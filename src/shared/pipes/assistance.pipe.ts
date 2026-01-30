import { Pipe, PipeTransform } from '@angular/core';
import {
  ProgressStatusEnum,
  StageEnum,
} from '../interfaces/assistance.interface';
import { getEnumValue } from '../functions/helper.function';

@Pipe({
  name: 'assistance',
  standalone: true,
})
export class AssistancePipe implements PipeTransform {
  transform(value: string | null | undefined, arg: string): string {
    if (!value || !arg) return '-';

    switch (arg) {
      case 'stage':
        return getEnumValue(StageEnum, value) ?? '-';
      case 'progressStatus':
        return getEnumValue(ProgressStatusEnum, value) ?? '-';
      default:
        return '-';
    }
  }
}
