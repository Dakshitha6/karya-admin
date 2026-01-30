import { Pipe, PipeTransform } from '@angular/core';
import { getDateFromObjectId } from '../functions/helper.function';

@Pipe({
  name: 'general',
  standalone: true,
})
export class GeneralPipe implements PipeTransform {
  transform(value: string | null | undefined, arg: string): string {
    if (!value || !arg) return '-';

    switch (arg) {
      case 'dateFromObjectId':
        return getDateFromObjectId(value);

      default:
        return '-';
    }
  }
}
