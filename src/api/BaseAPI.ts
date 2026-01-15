import { APIRequestContext, APIResponse } from '@playwright/test';
import { v4 as uuidv4 } from 'uuid';
import { DatabaseManager } from '../db/DatabaseManager';

export class BaseAPI {
  private requestContext: APIRequestContext;

  private testName: string;

  constructor(requestContext: APIRequestContext, testName: string = 'Unknown Test') {
    this.requestContext = requestContext;
    this.testName = testName;
  }

  private async sendRequest(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
    endpoint: string,
    data?: any,
    headers?: Record<string, string>
  ): Promise<APIResponse> {


    const startTime = Date.now();

    let response: APIResponse;
    try {
      response = await this.requestContext.fetch(endpoint, {
        method: method,
        data: data,
        headers: headers,
      });
    } catch (error) {
      console.error(`----- API Request Error (${method} ${endpoint}):`, error);
      throw error;
    }

    const duration = Date.now() - startTime;

    await this.logToDatabase(method, endpoint, response.status(), duration, data, response);

    return response;
  }

  private async logToDatabase(
    method: string,
    url: string,
    status: number,
    duration: number,
    requestBody: any,
    response: APIResponse
  ) {


    let responseBodyData: any = null;
    try {
      responseBodyData = await response.json();
    } catch {
      try {
        responseBodyData = await response.text();
      } catch { }
    }

    const db = DatabaseManager.getInstance();

    //Query
    const query = `
      INSERT INTO request_logs 
      (test_name, method, url, status_code, request_body, response_body, duration_ms)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
    `;

    const values = [
      this.testName,
      method,
      url,
      status,
      requestBody ? JSON.stringify(requestBody) : null,
      responseBodyData ? JSON.stringify(responseBodyData) : null,
      duration
    ];

    
    try {
      await db.query(query, values);
    } catch (err) {
      console.warn('---- Log Error:  => ', err);
    }
  }


  async get(endpoint: string, headers?: { [key: string]: string }) {
    return this.sendRequest('GET', endpoint, undefined, headers);
  }

  async post(endpoint: string, body: any, headers?: { [key: string]: string }) {
    return this.sendRequest('POST', endpoint, body, headers);
  }

  async put(endpoint: string, body: any, headers?: { [key: string]: string }) {
    return this.sendRequest('PUT', endpoint, body, headers);
  }

  async patch(endpoint: string, body: any, headers?: { [key: string]: string }) {
    return this.sendRequest('PATCH', endpoint, body, headers);
  }

  async delete(endpoint: string, headers?: { [key: string]: string }) {
    return this.sendRequest('DELETE', endpoint, undefined, headers);
  }
}