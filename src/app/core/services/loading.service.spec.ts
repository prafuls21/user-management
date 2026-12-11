import { LoadingService } from './loading.service';

describe('LoadingService', () => {
  it('should stay loading until every request has finished', () => {
    const service = new LoadingService();
    service.show();
    service.show();
    service.hide();
    expect(service.loading()).toBeTrue();
    service.hide();
    expect(service.loading()).toBeFalse();
    service.hide();
    expect(service.loading()).toBeFalse();
  });
});
