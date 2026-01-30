import { CommonModule, Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import {
  CertificationIF,
  EducationIF,
  UserIF,
  WorkExperienceIF,
} from '../../../shared/interfaces/users.interface';
import { getUserDetailsAPI } from '../../../shared/apis/user.api';
import { HttpService } from '../../../shared/services/http.service';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { isValidFirebaseUID } from '../../../shared/functions/helper.function';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { UserBasicInfoComponent } from '../user-basic-info/user-basic-info.component';
import { TabViewModule } from 'primeng/tabview';
import { AccordionModule } from 'primeng/accordion';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { CalendarModule } from 'primeng/calendar';
import { MultiSelectModule } from 'primeng/multiselect';
import { CheckboxModule } from 'primeng/checkbox';
import { DividerModule } from 'primeng/divider';
import { InputTextareaModule } from 'primeng/inputtextarea';

import {
  FormArray,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
} from '@angular/forms';
import { SKILLS } from '@root/src/shared/data/general.data';
import { TagModule } from 'primeng/tag';

const PRIMENG = [
  ButtonModule,
  ProgressSpinnerModule,
  TabViewModule,
  AccordionModule,
  CardModule,
  InputTextModule,
  CalendarModule,
  MultiSelectModule,
  CheckboxModule,
  DividerModule,
  InputTextareaModule,
  TagModule,
];
const CORE = [CommonModule, RouterLink, ReactiveFormsModule];
const COMP = [UserBasicInfoComponent];

@Component({
  selector: 'user-details',
  standalone: true,
  imports: [...CORE, ...PRIMENG, ...COMP],
  templateUrl: './user-details.component.html',
  styleUrl: './user-details.component.scss',
})
export class UserDetailsComponent implements OnInit {
  uid: string | undefined;
  userDetails?: UserIF | null;

  isPageLoading: boolean = true;
  isUserNotFound: boolean = false;

  skillsSet = SKILLS;

  personalInfoForm = new FormGroup({
    name: new FormControl(''),
    email: new FormControl(''),
    mobile: new FormControl(''),
    portfolioUrl: new FormControl(''),
    linkedinUrl: new FormControl(''),
  });

  profileSummaryControl = new FormControl();

  workExperienceForm = new FormGroup({
    workExperience: new FormArray([]),
  });

  educationForm = new FormGroup({
    education: new FormArray([]),
  });

  skillsAndCertificationForm = new FormGroup({
    skills: new FormControl<string[] | null>(null),
    certification: new FormArray([]),
  });

  constructor(
    private httpService: HttpService,
    private activatedRoute: ActivatedRoute,
    private location: Location
  ) {}

  async ngOnInit(): Promise<void> {
    let params = this.activatedRoute.snapshot.params['id'];

    if (isValidFirebaseUID(params)) {
      this.uid = params;
      await this.initializeData();
    } else {
      this.isPageLoading = false;
      this.isUserNotFound = true;
    }
  }

  async initializeData() {
    this.userDetails = await getUserDetailsAPI(this.httpService, this.uid);

    this.patchFormValues();
    this.isPageLoading = false;
  }

  patchFormValues() {
    let details = this.userDetails?.details;
    if (details) {
      this.personalInfoForm.patchValue({ ...details });
      this.profileSummaryControl.patchValue(details?.profileSummary ?? '');

      if (details.workExperience && details.workExperience?.length > 0) {
        let workFormGroups = this.prepareWorkExperienceToPatch(
          details.workExperience
        );
        workFormGroups?.forEach((fg) =>
          this.getWorkExperienceFormArray.push(fg)
        );
      } else {
        this.getWorkExperienceFormArray.push(
          new FormGroup({
            companyName: new FormControl(),
            jobTitle: new FormControl(),
            responsibilities: new FormControl(),
            startDate: new FormControl(),
            endDate: new FormControl(),
            isCurrentlyWorking: new FormControl(false),
          })
        );
      }

      if (details.education && details.education.length > 0) {
        let educationFormGroups = this.prepareEducationToPatch(
          details.education
        );
        educationFormGroups?.forEach((fg) =>
          this.getEducationFormArray.push(fg)
        );
      } else {
        this.getEducationFormArray.push(
          new FormGroup({
            university: new FormControl(),
            degree: new FormControl(),
            fieldOfStudy: new FormControl(),
            cgpa: new FormControl(),
            startDate: new FormControl(),
            endDate: new FormControl(),
            isCurrentlyStudying: new FormControl(false),
          })
        );
      }

      this.skillsAndCertificationForm.patchValue({ skills: details.skills });

      if (details.certification && details.certification.length > 0) {
        let certificationFormGroup = this.prepareCertificationToPatch(
          details.certification
        );

        certificationFormGroup?.forEach((fg) =>
          this.getCertificationFormArray.push(fg)
        );
      } else {
        this.getCertificationFormArray.push(
          new FormGroup({
            name: new FormControl(''),
            issuedDate: new FormControl(),
          })
        );
      }
    }
  }

  prepareWorkExperienceToPatch(works: WorkExperienceIF[] | undefined) {
    return works?.map(
      (w) =>
        new FormGroup({
          companyName: new FormControl(w.companyName),
          jobTitle: new FormControl(w.jobTitle),
          responsibilities: new FormControl(w.responsibilities),
          startDate: new FormControl(getISODateString(w.startDate ?? '')),
          endDate: new FormControl(getISODateString(w.endDate ?? '')),
          isCurrentlyWorking: new FormControl(w.endDate === ''),
        })
    );
  }

  prepareEducationToPatch(education: EducationIF[] | undefined) {
    return education?.map(
      (e) =>
        new FormGroup({
          university: new FormControl(e.university),
          degree: new FormControl(e.degree),
          fieldOfStudy: new FormControl(e.fieldOfStudy),
          cgpa: new FormControl(e.cgpa),
          startDate: new FormControl(getISODateString(e.startDate ?? '')),
          endDate: new FormControl(getISODateString(e.endDate ?? '')),
          isCurrentlyStudying: new FormControl(e.endDate === ''),
        })
    );
  }

  prepareCertificationToPatch(certification: CertificationIF[] | undefined) {
    return certification?.map(
      (c) =>
        new FormGroup({
          name: new FormControl(c.name),
          issuedDate: new FormControl(getISODateString(c.issueDate ?? '')),
        })
    );
  }

  get getWorkExperienceFormArray() {
    return this.workExperienceForm.get('workExperience') as FormArray;
  }

  get getEducationFormArray() {
    return this.educationForm.get('education') as FormArray;
  }

  get getCertificationFormArray() {
    return this.skillsAndCertificationForm.get('certification') as FormArray;
  }

  submitPersonalInfoForm() {
    console.log('@@  personalInfoForm: ', this.personalInfoForm.value);
  }

  submitProfileSummaryControl() {
    console.log(
      '@@  profileSummaryControl: ',
      this.profileSummaryControl.value
    );
  }

  submitWorkExperienceForm() {
    console.log('@@  workExperienceForm: ', this.workExperienceForm.value);
  }

  submitEducationForm() {
    console.log('@@  educationForm: ', this.educationForm.value);
  }

  submitSkillsAndCertificationForm() {
    console.log(
      '@@  skillsAndCertificationForm: ',
      this.skillsAndCertificationForm.value
    );
  }

  goBack() {
    this.location.back();
  }
}

export const getISODateString = (formattedDate?: string) => {
  if (!formattedDate || formattedDate === '') return;
  const parts = formattedDate.split('/');
  const dateString = `${parts[2]}-${parts[0].padStart(
    2,
    '0'
  )}-${parts[1].padStart(2, '0')}`;

  return new Date(dateString);
};
