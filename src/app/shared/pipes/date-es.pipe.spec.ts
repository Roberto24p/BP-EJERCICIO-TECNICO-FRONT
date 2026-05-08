import { DateEsPipe } from './date-es.pipe';

describe('DateEsPipe', () => {
  let pipe: DateEsPipe;

  beforeEach(() => {
    pipe = new DateEsPipe();
  });

  it('formatea una fecha ISO como DD/MM/YYYY', () => {
    expect(pipe.transform('2025-01-01')).toBe('01/01/2025');
  });

  it('devuelve cadena vacía cuando el valor es null', () => {
    expect(pipe.transform(null)).toBe('');
  });
});
