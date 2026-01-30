import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import {
  PROGRESS_STATUS,
  STAGE_LIST,
  TABLE_ROW_COUNT,
} from '@root/src/shared/data/general.data';
import {
  AssistanceFilterIF,
  AssistanceIF,
} from '@root/src/shared/interfaces/assistance.interface';
import { AssistancePipe } from '@root/src/shared/pipes/assistance.pipe';
import { UserPipe } from '@root/src/shared/pipes/user.pipe';
import { ButtonModule } from 'primeng/button';
import { PaginatorModule } from 'primeng/paginator';
import { SkeletonModule } from 'primeng/skeleton';
import { TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';
import { TagModule } from 'primeng/tag';
import { getSeverityByStage } from '@root/src/shared/functions/assistance.function';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';
import { SegmentComponent } from '@root/src/shared/components/segment/segment.component';
import { CardModule } from 'primeng/card';
import { MultiSelectModule } from 'primeng/multiselect';
import { DropDownIF } from '@root/src/shared/interfaces/general.interface';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { BadgeModule } from 'primeng/badge';
import { CalendarModule } from 'primeng/calendar';
import {
  getAllAssistanceAPI,
  updateAssistanceDetailsAPI,
} from '@root/src/shared/apis/assistance.api';
import { HttpService } from '@root/src/shared/services/http.service';
import { ToastService } from '@root/src/shared/services/toast.service';
import { UserService } from '@root/src/shared/services/user.service';

const PRIMENG = [
  ButtonModule,
  TableModule,
  TooltipModule,
  SkeletonModule,
  PaginatorModule,
  TagModule,
  ConfirmDialogModule,
  CardModule,
  MultiSelectModule,
  IconFieldModule,
  InputIconModule,
  InputTextModule,
  BadgeModule,
  CalendarModule,
];
const CORE = [CommonModule];
const SHARED = [UserPipe, AssistancePipe, SegmentComponent];

@Component({
  selector: 'assistance-requests',
  standalone: true,
  imports: [...CORE, ...PRIMENG, ...SHARED],
  templateUrl: './assistance-requests.component.html',
  styleUrl: './assistance-requests.component.scss',
  providers: [ConfirmationService],
})
export class AssistanceRequestsComponent implements OnInit {
  tableScrollHeight: number = 240;

  isTableLoading: boolean = true;
  assistanceList: AssistanceIF[] = [];

  currentPage: number = 1;
  totalAvailableAssistance: number = 0;
  tablePaginationFirst: number = 0;
  tablePaginationCount: number = TABLE_ROW_COUNT;

  tableFilters?: AssistanceFilterIF;
  showFilter: boolean = false;
  isFilterApplied: boolean = false;
  searchKey?: string;

  statusOptionList: DropDownIF[] = PROGRESS_STATUS;
  selectedStatus: string = PROGRESS_STATUS[0].code;

  stagesList: DropDownIF[] = STAGE_LIST;
  selectedStage: string[] = [];

  selectedUsers?: DropDownIF;
  usersList: DropDownIF[] = [];

  requestedDateRange?: Date[];

  // This will be used to cache the user details in userService for user pipe functionality.
  userUIDsForCache: string[] = [];

  constructor(
    private router: Router,
    private httpService: HttpService,
    private activatedRoute: ActivatedRoute,
    private confirmationService: ConfirmationService,
    private toastService: ToastService,
    private userService: UserService
  ) {}

  @HostListener('window:resize', ['$event'])
  onWindowResize(event: any) {
    this.setTableScrolling();
  }

  async ngOnInit() {
    this.setTableScrolling();
    await this.initData();
  }

  private setTableScrolling() {
    this.tableScrollHeight = window.innerHeight - 320;
  }

  async initData() {
    let params = this.activatedRoute.snapshot.queryParams;

    this.processQueryParams(params);
    await this.appendQueryParams({
      page: this.currentPage,
      search: this.searchKey,
      ...this.tableFilters,
    });

    this.activatedRoute.queryParams.subscribe(async (params) => {
      this.processQueryParams(params);
      await this.getAssistanceList();
    });
  }

  processQueryParams(params: any) {
    let page: string = params['page'] ?? 1;
    let search: string = params['search'];

    let progressStatus: string = params['progressStatus'] ?? 'open';
    let stage: string[] = params['stage'];
    let uid: string[] = params['uid'];
    let requestedOn: string[] = params['requestedOn'];
    let recentlyModified;

    if (params['recentlyModified'] !== undefined) {
      recentlyModified = params['recentlyModified'] === 'true';
    }

    const isValidStatus: boolean = this.statusOptionList.some(
      (i) => i.code === progressStatus
    );

    if (!isValidStatus) {
      progressStatus = 'open';
    }

    this.selectedStatus = progressStatus;
    this.currentPage = parseInt(page);
    this.searchKey = search;

    if (this.currentPage === 1) {
      this.tablePaginationFirst = 0;
    } else {
      this.tablePaginationFirst =
        (this.currentPage - 1) * this.tablePaginationCount;
    }

    this.tableFilters = {
      uid: uid,
      progressStatus: progressStatus,
      stage: stage,
      requestedOn: requestedOn,
      recentlyModified: recentlyModified,
    };
  }

  async getAssistanceList() {
    this.isTableLoading = true;
    this.assistanceList = [];

    let result = await getAllAssistanceAPI(
      this.httpService,
      this.currentPage,
      this.tablePaginationCount,
      this.tableFilters,
      this.searchKey
    );

    await this.processUsedIdsForCache(result?.assistanceRequests ?? []);

    this.assistanceList = result?.assistanceRequests ?? [];

    this.totalAvailableAssistance = result?.totalCount ?? 0;

    this.isTableLoading = false;
  }

  async processUsedIdsForCache(assistance: AssistanceIF[]) {
    let uids = assistance.map((i) => i.metadataCreate?.by ?? undefined);

    await this.userService.updateUsersCache(uids);
  }

  onChangeStatus(code: string) {
    this.selectedStatus = code;
    this.appendQueryParams({ progressStatus: code });
  }

  getSeverity(stage: string) {
    return getSeverityByStage(stage);
  }

  onClickUserRow(id: string) {
    this.router.navigate([`/assistance-requests/${id}`]);
  }

  completeAssistance(request: AssistanceIF, event: any) {
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message:
        'Are you sure that you want to complete this assistance request? ',
      header: 'Complete Confirmation',
      icon: 'pi pi-verified',
      acceptIcon: 'none',
      rejectIcon: 'none',
      acceptButtonStyleClass: 'p-button-success p-button-text',
      rejectButtonStyleClass: 'p-button-secondary p-button-text',
      accept: async () => {
        await this.completeAssistanceRequest(request);
      },
      reject: () => {},
    });
  }

  cancelAssistance(request: AssistanceIF, event: any) {
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message:
        'Are you sure that you want to mark this assistance request as cancelled? ',
      header: 'Cancel Confirmation',
      icon: 'pi pi-times-circle',
      acceptIcon: 'none',
      rejectIcon: 'none',
      acceptButtonStyleClass: 'p-button-danger p-button-text',
      rejectButtonStyleClass: 'p-button-secondary p-button-text',
      accept: async () => {
        await this.cancelAssistanceRequest(request);
      },
      reject: () => {},
    });
  }

  async completeAssistanceRequest(request: AssistanceIF) {
    let detailsToUpdate = {
      progressStatus: 'completed',
      metadataCreate: request.metadataCreate,
    };

    let result = await updateAssistanceDetailsAPI(
      this.httpService,
      detailsToUpdate,
      request._id!
    );

    if (result) {
      this.removeAssistanceFromTable(request._id!);

      this.toastService.messageService!.add({
        severity: 'success',
        summary: 'Completed',
        detail: 'Successfully moved to completed.',
      });
    } else {
      this.toastService.messageService!.add({
        severity: 'danger',
        summary: 'Failed to complete',
        detail: 'Unable to complete. Try again',
      });
    }
  }

  async cancelAssistanceRequest(request: AssistanceIF) {
    let detailsToUpdate = {
      progressStatus: 'cancelled',
      metadataCreate: request.metadataCreate,
    };

    let result = await updateAssistanceDetailsAPI(
      this.httpService,
      detailsToUpdate,
      request._id!
    );

    if (result) {
      this.removeAssistanceFromTable(request._id!);
      this.toastService.messageService!.add({
        severity: 'success',
        summary: 'Cancelled',
        detail: 'Successfully moved to cancelled',
      });
    } else {
      this.toastService.messageService!.add({
        severity: 'danger',
        summary: 'Failed to cancel',
        detail: 'Unable to cancel. Try again',
      });
    }
  }

  private removeAssistanceFromTable(id: string) {
    const indexToRemove = this.assistanceList.findIndex((i) => i._id == id);

    if (indexToRemove != -1) {
      this.assistanceList.splice(indexToRemove, 1);
    }
  }

  async onPageChange(pageValue: any) {
    this.currentPage = parseInt(pageValue.page) + 1;
    this.appendQueryParams({ page: this.currentPage });
  }

  async appendQueryParams(params: any) {
    await this.router.navigate([], {
      relativeTo: this.activatedRoute,
      queryParams: { ...params },
      queryParamsHandling: 'merge',
    });
  }
}
