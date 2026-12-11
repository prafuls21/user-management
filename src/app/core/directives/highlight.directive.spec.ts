// src/app/core/directives/highlight.directive.spec.ts
import { HighlightDirective } from './highlight.directive';
import { Component, DebugElement } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

@Component({
  standalone: true,
  imports: [HighlightDirective],
  template: `<div appHighlight [highlightColor]="'yellow'">Test</div>`
})
class TestComponent {}

describe('HighlightDirective', () => {
  let fixture: ComponentFixture<TestComponent>;
  let directiveEl: DebugElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [TestComponent] });
    fixture = TestBed.createComponent(TestComponent);
    directiveEl = fixture.debugElement.query(By.directive(HighlightDirective));
    fixture.detectChanges();
  });

  it('should create an instance', () => {
    expect(directiveEl.injector.get(HighlightDirective)).toBeTruthy();
  });

  it('should highlight on mouseenter', () => {
    directiveEl.triggerEventHandler('mouseenter', null);
    expect(directiveEl.nativeElement.style.backgroundColor).toBe('yellow');
  });

  it('should remove highlight on mouseleave', () => {
    directiveEl.triggerEventHandler('mouseenter', null);
    directiveEl.triggerEventHandler('mouseleave', null);
    expect(directiveEl.nativeElement.style.backgroundColor).toBe('');
  });
});
