import { CommonModule, Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AccordionModule } from 'primeng/accordion';
import { ButtonModule } from 'primeng/button';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { TabViewModule } from 'primeng/tabview';
import { UserBasicInfoComponent } from '../../user-manager/user-basic-info/user-basic-info.component';
import {
  AssistanceIF,
  StageEnum,
} from '@root/src/shared/interfaces/assistance.interface';
import { UserIF } from '@root/src/shared/interfaces/users.interface';
import { HttpService } from '@root/src/shared/services/http.service';
import { isValidObjectId } from '@root/src/shared/functions/helper.function';
import {
  getAssistanceDetailsAPI,
  updateAssistanceDetailsAPI,
} from '@root/src/shared/apis/assistance.api';
import { GeneralService } from '@root/src/shared/services/general.service';
import { TagModule } from 'primeng/tag';
import { AssistancePipe } from '@root/src/shared/pipes/assistance.pipe';
import { EditorModule } from 'primeng/editor';

import {
  getSeverityByStage,
  getSeverityByStatus,
} from '@root/src/shared/functions/assistance.function';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { UserService } from '@root/src/shared/services/user.service';
import { DropDownIF } from '@root/src/shared/interfaces/general.interface';
import { STAGE_LIST } from '@root/src/shared/data/general.data';
import { ToastService } from '@root/src/shared/services/toast.service';

const PRIMENG = [
  ButtonModule,
  ProgressSpinnerModule,
  TabViewModule,
  AccordionModule,
  TagModule,
  InputTextModule,
  DropdownModule,
  EditorModule,
];
const CORE = [CommonModule, RouterLink, ReactiveFormsModule];
const COMP = [UserBasicInfoComponent];
const SHARED = [AssistancePipe];
@Component({
  selector: 'assistance-request-details',
  standalone: true,
  imports: [...CORE, ...PRIMENG, ...COMP, ...SHARED],
  templateUrl: './assistance-request-details.component.html',
  styleUrl: './assistance-request-details.component.scss',
})
export class AssistanceRequestDetailsComponent implements OnInit {
  assistanceId: string | undefined;
  assistanceDetails: AssistanceIF | undefined;
  userDetails?: UserIF | null;

  isPageLoading: boolean = true;
  isUserNotFound: boolean = false;
  isUpdateButtonLoading: boolean = false;

  assistanceForm: FormGroup;
  stages: DropDownIF[] = STAGE_LIST;

  constructor(
    private httpService: HttpService,
    private activatedRoute: ActivatedRoute,
    private userService: UserService,
    private location: Location,
    private formBuilder: FormBuilder,
    private toastService: ToastService
  ) {
    this.assistanceForm = this.formBuilder.group({
      stage: ['', Validators.required],
      attempt1Comment: [''],
      attempt2Comment: [''],
      attempt3Comment: [''],
      notes: [''],
    });
  }

  async ngOnInit(): Promise<void> {
    let paramId = this.activatedRoute.snapshot.params['id'];

    if (isValidObjectId(paramId)) {
      this.assistanceId = paramId;
      await this.initializeData();
    } else {
      this.isPageLoading = false;
      this.isUserNotFound = true;
    }
  }

  async initializeData() {
    let result = await getAssistanceDetailsAPI(
      this.httpService,
      this.assistanceId!
    );

    if (result) {
      this.assistanceDetails = result;

      this.userDetails = await this.userService.getUserFromCache(
        this.assistanceDetails?.metadataCreate?.by
      );

      this.patchFormValues();
    }

    this.isPageLoading = false;
  }

  patchFormValues() {
    this.assistanceForm.patchValue({
      ...this.assistanceDetails,
      stage: STAGE_LIST.find(
        (e) => e.code == (this.assistanceDetails?.stage ?? 'notInitiated')
      ),
    });
  }

  async updateAssistanceDetails() {
    this.isUpdateButtonLoading = true;
    if (this.assistanceForm.valid) {
      let detailsToUpdate: AssistanceIF = this.prepareAssistanceData();

      let result = await updateAssistanceDetailsAPI(
        this.httpService,
        detailsToUpdate,
        this.assistanceId!
      );

      if (result) {
        this.toastService.messageService!.add({
          severity: 'success',
          summary: 'Updated',
          detail: 'Assistance request details updated.',
        });
      } else {
        this.toastService.messageService!.add({
          severity: 'danger',
          summary: 'Failed',
          detail: 'Unable to update the assistance details.',
        });
      }
    }
    this.isUpdateButtonLoading = false;
  }

  private prepareAssistanceData(): AssistanceIF {
    return {
      ...this.assistanceForm.value,
      stage: this.assistanceForm.get('stage')?.value?.code ?? 'notInitiated',
      metadataCreate: this.assistanceDetails?.metadataCreate,
    };
  }

  getStageSeverity(stage?: string) {
    return getSeverityByStage(stage);
  }

  getStatusSeverity(status?: string) {
    return getSeverityByStatus(status);
  }

  goBack() {
    this.location.back();
  }

  submitForm() {
    this.updateAssistanceDetails();
    // console.log('@@  this.assistanceForm: ', this.assistanceForm.value);
  }
}
