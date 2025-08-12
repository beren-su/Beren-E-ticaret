import { Component, Input, Output, EventEmitter, HostListener, ElementRef } from '@angular/core';

@Component({
  selector: 'app-image-zoom',
  templateUrl: './image-zoom.component.html',
  styleUrls: ['./image-zoom.component.scss']
})
export class ImageZoomComponent {
  @Input() src: string = '';
  @Input() alt: string = '';
  @Input() maxZoom: number = 3;
  @Input() zoomLevel: number = 1;
  @Output() zoomChange = new EventEmitter<number>();

  isZoomed = false;
  zoomX = 0;
  zoomY = 0;

  constructor(private elementRef: ElementRef) {}

  @HostListener('mouseenter')
  onMouseEnter(): void {
    this.isZoomed = true;
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    this.isZoomed = false;
  }

  @HostListener('mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    if (!this.isZoomed) return;

    const rect = this.elementRef.nativeElement.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    this.zoomX = (x / rect.width) * 100;
    this.zoomY = (y / rect.height) * 100;
  }

  zoomIn(): void {
    if (this.zoomLevel < this.maxZoom) {
      this.zoomLevel = Math.min(this.zoomLevel + 0.5, this.maxZoom);
      this.zoomChange.emit(this.zoomLevel);
    }
  }

  zoomOut(): void {
    if (this.zoomLevel > 1) {
      this.zoomLevel = Math.max(this.zoomLevel - 0.5, 1);
      this.zoomChange.emit(this.zoomLevel);
    }
  }

  resetZoom(): void {
    this.zoomLevel = 1;
    this.zoomChange.emit(this.zoomLevel);
  }

  getZoomTransform(): string {
    return `scale(${this.zoomLevel})`;
  }

  getZoomStyle(): any {
    if (!this.isZoomed) return {};

    return {
      transform: this.getZoomTransform(),
      transformOrigin: `${this.zoomX}% ${this.zoomY}%`
    };
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = 'https://via.placeholder.com/800x600?text=Gorsel+Yuklenemedi';
  }
}
