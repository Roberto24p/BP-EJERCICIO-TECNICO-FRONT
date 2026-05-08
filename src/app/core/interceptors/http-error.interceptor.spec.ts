import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { httpErrorInterceptor } from './http-error.interceptor';

describe('httpErrorInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([httpErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('transforma el error de la API en un HttpFailure con el mensaje', () => {
    let error: any;
    http.get('/test').subscribe({ error: (e) => (error = e) });

    httpMock.expectOne('/test').flush(
      { message: 'Invalid body' },
      { status: 400, statusText: 'Bad Request' },
    );

    expect(error.status).toBe(400);
    expect(error.message).toBe('Invalid body');
  });

  it('devuelve un mensaje específico cuando no hay conexión (status 0)', () => {
    let error: any;
    http.get('/test').subscribe({ error: (e) => (error = e) });

    httpMock
      .expectOne('/test')
      .error(new ProgressEvent('error'), { status: 0, statusText: 'Unknown' });

    expect(error.message).toContain('No se pudo conectar');
  });
});
