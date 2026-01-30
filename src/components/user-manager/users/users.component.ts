import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { PaginatorModule } from 'primeng/paginator';
import { SkeletonModule } from 'primeng/skeleton';
import { TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';
import { TABLE_ROW_COUNT } from '../../../shared/data/general.data';
import {
  UserFilterIF,
  UserIF,
} from '../../../shared/interfaces/users.interface';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { TagModule } from 'primeng/tag';
import { getAllUsersAPI } from '@root/src/shared/apis/user.api';
import { HttpService } from '@root/src/shared/services/http.service';
import { GeneralPipe } from '@root/src/shared/pipes/general.pipe';
import { DropdownModule } from 'primeng/dropdown';
import { FormsModule } from '@angular/forms';
import { debounceTime, Subject } from 'rxjs';
import { DropDownIF } from '@root/src/shared/interfaces/general.interface';

const PRIMENG = [
  ButtonModule,
  TableModule,
  TooltipModule,
  SkeletonModule,
  PaginatorModule,
  IconFieldModule,
  InputIconModule,
  InputTextModule,
  TagModule,
  DropdownModule,
];
const CORE = [CommonModule, FormsModule];
const SHARED = [GeneralPipe];
const COMP = [];

@Component({
  selector: 'users',
  standalone: true,
  imports: [...CORE, ...PRIMENG, ...SHARED],
  templateUrl: './users.component.html',
  styleUrl: './users.component.scss',
})
export class UsersComponent implements OnInit {
  tableScrollHeight: number = 240;

  isTableLoading: boolean = true;
  usersList: UserIF[] = [];

  currentPage: number = 1;
  totalUsers: number = 0;
  totalMatchingUsers: number = 0;
  tablePaginationFirst: number = 0;
  // tablePaginationLast: number = 0;

  tablePaginationCount: number = TABLE_ROW_COUNT;

  tableFilters?: UserFilterIF;
  userFilterTypes: DropDownIF[] = [
    { code: 'all', name: 'All users' },
    { code: 'pro', name: 'Pro users' },
    { code: 'free', name: 'Free users' },
  ];
  selectedUserType: DropDownIF = { code: 'all', name: 'All users' };

  showFilter: boolean = false;
  isFilterApplied: boolean = false;
  searchKey?: string;
  private searchSubject = new Subject<string | undefined>();

  joinedDateRange?: Date[];

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private httpService: HttpService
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
    this.tableScrollHeight = window.innerHeight - 310;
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
      await this.getUsersList();
    });

    this.searchSubject.pipe(debounceTime(300)).subscribe((searchTerm) => {
      this.appendQueryParams({ search: searchTerm });
    });
  }

  processQueryParams(params: any) {
    let page: string = params['page'] ?? '1';
    let joinedDate = params['joinedDate'];

    if (params['search'] && params['search'] != '') {
      this.searchKey = params['search'];
    }

    if (params['userType']) {
      this.selectedUserType =
        this.userFilterTypes.find((type) => type.code === params['userType']) ??
        this.userFilterTypes[0];
    }

    this.currentPage = parseInt(page);

    if (this.currentPage === 1) {
      this.tablePaginationFirst = 0;
    } else {
      this.tablePaginationFirst =
        (this.currentPage - 1) * this.tablePaginationCount;
    }

    this.tableFilters = {
      userType: this.selectedUserType.code,
      joinedDate: joinedDate,
    };
  }

  async getUsersList() {
    this.isTableLoading = true;
    this.usersList = [];

    let result = await getAllUsersAPI({
      httpService: this.httpService,
      page: this.currentPage,
      count: this.tablePaginationCount,
      filters: this.tableFilters,
      search: this.searchKey,
    });

    this.usersList = result?.users ?? [];

    this.totalUsers = result?.totalDocCount ?? 0;
    this.totalMatchingUsers = result?.totalMatchedCount ?? 0;

    // this.tablePaginationLast =
    //   this.tablePaginationFirst + this.tablePaginationCount >
    //   this.totalMatchingUsers
    //     ? this.totalMatchingUsers
    //     : this.tablePaginationFirst + this.tablePaginationCount;

    this.isTableLoading = false;
  }

  onClickUserRow(uid: string) {
    this.router.navigate([`/users/${uid}`]);
  }

  async onPageChange(pageValue: any) {
    this.currentPage = parseInt(pageValue.page) + 1;
    this.appendQueryParams({ page: this.currentPage });
  }

  async onSearch() {
    this.searchSubject.next(this.searchKey);
  }

  async onFilterByUserType() {
    this.appendQueryParams({ userType: this.selectedUserType.code, page: 1 });
  }

  async appendQueryParams(params: any) {
    await this.router.navigate([], {
      relativeTo: this.activatedRoute,
      queryParams: { ...params },
      queryParamsHandling: 'merge',
    });
  }
}
