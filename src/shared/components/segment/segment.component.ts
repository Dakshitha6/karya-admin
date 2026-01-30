import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  ElementRef,
  HostListener,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { DropDownIF } from '../../interfaces/general.interface';

const CORE = [CommonModule];

@Component({
  selector: 'app-segment',
  standalone: true,
  imports: [...CORE],
  templateUrl: './segment.component.html',
  styleUrls: ['./segment.component.scss'],
})
export class SegmentComponent implements OnInit {
  @Input() currentItem!: string;
  @Input() items!: DropDownIF[];
  @Output() onIndexChange = new EventEmitter<string>();

  // isSegmentScrollable = false;

  // @ViewChild('segmentWrapper')
  // scrollDivRef: ElementRef<HTMLDivElement> | null = null;

  constructor() {}

  ngOnInit(): void {
    // setTimeout(() => {
    //   this.addScrollEventListener();
    // }, 20);
  }

  // @HostListener('window:resize')
  // onWindowResize() {
  //   this.checkScrollableContent();
  // }

  // checkScrollableContent() {
  //   if (this.scrollDivRef?.nativeElement) {
  //     this.isSegmentScrollable =
  //       this.scrollDivRef.nativeElement.scrollWidth >
  //       this.scrollDivRef.nativeElement.clientWidth;
  //   }
  // }

  // addScrollEventListener() {
  //   if (this.scrollDivRef?.nativeElement) {
  //     this.scrollDivRef.nativeElement.addEventListener(
  //       'wheel',
  //       (event: WheelEvent) => {
  //         event.preventDefault();
  //         this.scrollDivRef?.nativeElement!.scrollBy({
  //           left: event.deltaY < 0 ? -40 : 40,
  //         });
  //       }
  //     );
  //     this.checkScrollableContent();
  //   }
  // }

  onClickSegmentItem(code: string) {
    this.currentItem = code;
    this.onIndexChange.emit(code);
  }

  // onClickScrollLeft() {
  //   this.scrollDivRef?.nativeElement.scrollBy({ left: -80 });
  // }

  // onClickScrollRight() {
  //   this.scrollDivRef?.nativeElement.scrollBy({ left: 80 });
  // }
}
