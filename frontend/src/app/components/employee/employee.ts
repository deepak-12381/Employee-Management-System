 import { HttpErrorResponse } from '@angular/common/http';

 import { Component, OnInit } from '@angular/core';

import { CommonModule } from '@angular/common';

import { FormsModule } from '@angular/forms';

import { EmployeeService } from '../../services/employee';

import { Employee } from '../../models/employee';
import { AuthService } from '../../services/auth';



@Component({

  selector: 'app-employee',

  standalone: true,

  imports: [CommonModule, FormsModule],

  templateUrl: './employee.html',

  styleUrl: './employee.css'

})

export class EmployeeComponent implements OnInit {



  employees: Employee[] = [];

  totalEmployees: number = 0;

itCount: number = 0;

hrCount: number = 0;
canManageEmployees: boolean;
errorMessage = '';
successMessage = '';

 



  employee: Employee = {

    name: '',

    email: '',

    department: ''

  };



  isEditMode = false;



  editEmployeeId: number | null = null;



  constructor(
    private employeeService: EmployeeService,
    private authService: AuthService
  ) {
    this.canManageEmployees = this.authService.getRole() === 'ADMIN';
  }



  ngOnInit(): void {

    this.loadEmployees();

  }



  // LOAD EMPLOYEES

  // LOAD EMPLOYEES

loadEmployees(): void {

  this.employeeService.getEmployees().subscribe({

    next: (data) => {

      this.employees = data;

      this.recalculateSummary();

    },

    error: (error: unknown) => {
      this.errorMessage = this.getErrorMessage(
        error,
        'Unable to load employees. Please try again.'
      );
    }

  });

}



  // SUBMIT

  onSubmit(): void {

    this.errorMessage = '';
    this.successMessage = '';

    if (!this.isEmployeeFormValid()) {
      return;
    }

    if (this.isEditMode) {

      this.updateEmployee();

    }

    else {

      this.addEmployee();

    }

  }



  // ADD EMPLOYEE

  addEmployee(): void {



    const employeeData = {

      name: this.employee.name.trim(),

      email: this.employee.email.trim(),

      department: this.employee.department.trim()

    };



    this.employeeService.addEmployee(employeeData).subscribe({



      next: (response) => {

        this.employees = [...this.employees, response];
        this.recalculateSummary();
        this.resetForm();
        this.successMessage = 'Employee added successfully.';
      },



      error: (error: unknown) => {
        this.errorMessage = this.getErrorMessage(
          error,
          'Unable to add employee. Please try again.'
        );
      }

    });

  }



  // EDIT EMPLOYEE

  editEmployee(emp: Employee): void {



    this.employee = {

      id: emp.id,

      name: emp.name,

      email: emp.email,

      department: emp.department

    };



    this.editEmployeeId = emp.id ?? null;



    this.isEditMode = true;
    this.errorMessage = '';
    this.successMessage = '';

  }



  // UPDATE EMPLOYEE

  updateEmployee(): void {



    if (this.editEmployeeId === null) return;



    const updatedData = {

      name: this.employee.name.trim(),

      email: this.employee.email.trim(),

      department: this.employee.department.trim()

    };



    this.employeeService

      .updateEmployee(this.editEmployeeId, updatedData)

      .subscribe({



        next: (response) => {



          const index = this.employees.findIndex(

            emp => emp.id === this.editEmployeeId

          );



          if (index !== -1) {

            this.employees[index] = response;
          }

          this.recalculateSummary();
          this.resetForm();
          this.successMessage = 'Employee updated successfully.';

        },



        error: (error: unknown) => {
          this.errorMessage = this.getErrorMessage(
            error,
            'Unable to update employee. Please try again.'
          );
        }

      });

  }



  // DELETE EMPLOYEE

  deleteEmployee(employee: Employee): void {



    if (employee.id === undefined) return;

    if (!window.confirm(`Are you sure you want to delete ${employee.name}?`)) {
      return;
    }



    this.errorMessage = '';
    this.successMessage = '';

    this.employeeService.deleteEmployee(employee.id).subscribe({



      next: () => {



        this.employees = this.employees.filter(
          emp => emp.id !== employee.id
        );
        this.recalculateSummary();
        this.successMessage = 'Employee deleted successfully.';

      },



      error: (error: unknown) => {
        this.errorMessage = this.getErrorMessage(
          error,
          'Unable to delete employee. Please try again.'
        );
      }

    });

  }



  private isEmployeeFormValid(): boolean {
    if (
      !this.employee.name.trim() ||
      !this.employee.email.trim() ||
      !this.employee.department.trim()
    ) {
      this.errorMessage = 'Name, email, and department are required.';
      return false;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(this.employee.email.trim())) {
      this.errorMessage = 'Please enter a valid email address.';
      return false;
    }

    return true;
  }

  private recalculateSummary(): void {
    this.totalEmployees = this.employees.length;
    this.itCount = this.employees.filter(
      emp => emp.department?.toLowerCase() === 'it'
    ).length;
    this.hrCount = this.employees.filter(
      emp => emp.department?.toLowerCase() === 'hr'
    ).length;
  }

  private getErrorMessage(error: unknown, fallback: string): string {
    if (
      error instanceof HttpErrorResponse &&
      typeof error.error === 'object' &&
      error.error !== null &&
      'message' in error.error &&
      typeof error.error.message === 'string'
    ) {
      return error.error.message;
    }

    return fallback;
  }

  // RESET FORM

  resetForm(): void {



    this.employee = {

      name: '',

      email: '',

      department: ''

    };



    this.isEditMode = false;



    this.editEmployeeId = null;

  }



  // EXPORT TO EXCEL

  async exportToExcel(): Promise<void> {
    const [XLSX, fileSaver] = await Promise.all([
      import('xlsx'),
      import('file-saver')
    ]);

    const worksheet: import('xlsx').WorkSheet =

      XLSX.utils.json_to_sheet(this.employees);



    const workbook: import('xlsx').WorkBook = {

      Sheets: { Employees: worksheet },

      SheetNames: ['Employees']

    };



    const excelBuffer: any = XLSX.write(

      workbook,

      {

        bookType: 'xlsx',

        type: 'array'

      }

    );



    const data: Blob = new Blob(

      [excelBuffer],

      {

        type:

          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8'

      }

    );



    fileSaver.saveAs(data, 'employees.xlsx');

  }



  // EXPORT TO PDF

  async exportToPDF(): Promise<void> {
  const [jsPDFModule, autoTableModule] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable')
  ]);
  const jsPDF = jsPDFModule.default;
  const autoTable = autoTableModule.default;
  const doc = new jsPDF();

  doc.text('Employee Management Report', 14, 15);

  autoTable(doc, {

    head: [['ID', 'Name', 'Email', 'Department']],

    body: this.employees.map(emp => [

      emp.id ?? '',

      emp.name,

      emp.email,

      emp.department

    ])

  });

  doc.save('employees.pdf');

}

}