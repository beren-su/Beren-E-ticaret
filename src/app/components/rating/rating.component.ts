import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-rating',
  templateUrl: './rating.component.html',
  styleUrls: ['./rating.component.scss']
})
export class RatingComponent {
  @Input() rating: number = 0;
  @Input() readonly: boolean = false;
  @Input() showValue: boolean = false;
  @Output() ratingChange = new EventEmitter<number>();

  stars = [1, 2, 3, 4, 5];
  hoverRating = 0;

  setRating(rating: number): void {
    if (!this.readonly) {
      this.rating = rating;
      this.ratingChange.emit(this.rating);
    }
  }

  setHoverRating(rating: number): void {
    if (!this.readonly) {
      this.hoverRating = rating;
    }
  }

  getStarClass(star: number): string {
    const currentRating = this.hoverRating || this.rating;
    let classes = [];

    if (currentRating >= star) {
      classes.push('filled');
    } else if (currentRating >= star - 0.5) {
      classes.push('half-filled');
    }

    if (this.hoverRating && star <= this.hoverRating) {
      classes.push('hover');
    }

    if (this.readonly) {
      classes.push('readonly');
    }

    return classes.join(' ');
  }

  getStarIcon(star: number): string {
    const currentRating = this.hoverRating || this.rating;
    
    if (currentRating >= star) {
      return 'star';
    } else if (currentRating >= star - 0.5) {
      return 'star_half';
    } else {
      return 'star_border';
    }
  }
}
