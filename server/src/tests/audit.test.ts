import request from 'supertest';
import app from '../app';
import axios from 'axios';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('POST /api/audit', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should successfully audit a valid webpage and return correct parser metrics', async () => {
    const mockHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Test Page Title</title>
          <meta name="description" content="This is a test description of the page.">
        </head>
        <body>
          <h1>Heading 1</h1>
          <h1>Heading 2</h1>
          <p>This is a paragraph with exactly ten words for count.</p>
          <img src="pic1.jpg" alt="A nice picture" />
          <img src="pic2.jpg" /> <!-- missing alt -->
          <img src="pic3.jpg" alt="" /> <!-- missing alt (empty) -->
        </body>
      </html>
    `;

    mockedAxios.get.mockResolvedValueOnce({
      status: 200,
      headers: {
        'content-type': 'text/html; charset=utf-8',
      },
      data: mockHtml,
      config: { url: 'https://example.com' },
      request: {
        res: {
          responseUrl: 'https://example.com/redirected',
        },
      },
    });

    const response = await request(app)
      .post('/api/audit')
      .send({ url: 'https://example.com' });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    
    const { data } = response.body;
    expect(data.status).toBe(200);
    expect(data.finalUrl).toBe('https://example.com/redirected');
    expect(data.title).toBe('Test Page Title');
    expect(data.description).toBe('This is a test description of the page.');
    expect(data.h1Count).toBe(2);
    expect(data.missingAltCount).toBe(2); // pic2 and pic3
    expect(data.wordCount).toBeGreaterThan(0);
    expect(typeof data.responseTimeMs).toBe('number');
  });

  it('should return 400 Bad Request for an invalid URL format', async () => {
    const response = await request(app)
      .post('/api/audit')
      .send({ url: 'not-a-valid-url' });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.error).toContain('Invalid URL');
  });

  it('should return 400 Bad Request for an empty URL string', async () => {
    const response = await request(app)
      .post('/api/audit')
      .send({ url: '' });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.error).toContain('URL cannot be empty');
  });

  it('should return 504 Gateway Timeout when target website requests time out', async () => {
    mockedAxios.get.mockRejectedValueOnce({
      code: 'ECONNABORTED',
      message: 'timeout of 10000ms exceeded',
    });

    const response = await request(app)
      .post('/api/audit')
      .send({ url: 'https://example.com' });

    expect(response.status).toBe(504);
    expect(response.body.success).toBe(false);
    expect(response.body.code).toBe('TIMEOUT');
    expect(response.body.error).toContain('timed out');
  });

  it('should return 400 Bad Request when DNS fails to resolve', async () => {
    mockedAxios.get.mockRejectedValueOnce({
      code: 'ENOTFOUND',
      message: 'getaddrinfo ENOTFOUND example.com',
    });

    const response = await request(app)
      .post('/api/audit')
      .send({ url: 'https://example.com' });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.code).toBe('DNS_FAILURE');
    expect(response.body.error).toContain('DNS resolution failed');
  });

  it('should return 400 Bad Request when Content-Type is non-HTML', async () => {
    mockedAxios.get.mockResolvedValueOnce({
      status: 200,
      headers: {
        'content-type': 'application/pdf',
      },
      data: '%PDF-1.4...',
      config: { url: 'https://example.com/doc.pdf' },
    });

    const response = await request(app)
      .post('/api/audit')
      .send({ url: 'https://example.com/doc.pdf' });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.code).toBe('INVALID_CONTENT_TYPE');
    expect(response.body.error).toContain('HTML content');
  });
});
