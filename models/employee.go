package models

import (
	"context"
	"time"

	"go.laravel.com/auth"
	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/model"
)

const (
	EmploymentStatusActive     = "active"
	EmploymentStatusProbation  = "probation"
	EmploymentStatusContract   = "contract"
	EmploymentStatusResigned   = "resigned"
	EmploymentStatusTerminated = "terminated"
	EmploymentStatusRetired    = "retired"
)

const (
	ProfileChangePending   = "pending_approval"
	ProfileChangeApproved  = "approved"
	ProfileChangeRejected  = "rejected"
	ProfileChangeCancelled = "cancelled"
)

type Employee struct {
	model.Model

	ID             int64      `json:"id"`
	EmployeeNumber string     `json:"employee_number"`
	UserID         *int64     `json:"user_id"`
	FirstName      string     `json:"first_name"`
	LastName       *string    `json:"last_name"`
	Email          string     `json:"email"`
	Phone          *string    `json:"phone"`
	Mobile         *string    `json:"mobile"`
	PlaceOfBirth   *string    `json:"place_of_birth"`
	DateOfBirth    *date.Date `json:"date_of_birth"`
	Gender         *string    `json:"gender"`
	Religion       *string    `json:"religion"`
	BloodType      *string    `json:"blood_type"`
	MaritalStatus  *string    `json:"marital_status"`
	PTKPStatus     *string    `json:"ptkp_status"`
	NationalID     *string    `json:"national_id"`
	TaxID          *string    `json:"tax_id"`
	Address        *string    `json:"address"`
	City           *string    `json:"city"`
	State          *string    `json:"state"`
	PostalCode     *string    `json:"postal_code"`
	Country        string     `json:"country" db:",default"`

	DepartmentID      *int64     `json:"department_id"`
	PositionID        *int64     `json:"position_id"`
	EmploymentTypeID  *int64     `json:"employment_type_id"`
	ManagerID         *int64     `json:"manager_id"`
	JoinDate          *date.Date `json:"join_date"`
	ContractStartDate *date.Date `json:"contract_start_date"`
	ContractEndDate   *date.Date `json:"contract_end_date"`
	PermanentDate     *date.Date `json:"permanent_date"`
	ResignationDate   *date.Date `json:"resignation_date"`
	EmploymentStatus  string     `json:"employment_status" db:",default"`

	BasicSalary       int64   `json:"basic_salary" db:",default"`
	BankName          *string `json:"bank_name"`
	BankAccountNumber *string `json:"bank_account_number"`
	BankAccountName   *string `json:"bank_account_name"`

	EmergencyContactName         *string `json:"emergency_contact_name"`
	EmergencyContactRelationship *string `json:"emergency_contact_relationship"`
	EmergencyContactPhone        *string `json:"emergency_contact_phone"`

	PhotoURL  *string    `json:"photo_url"`
	IsActive  bool       `json:"is_active" db:",default"`
	CreatedAt time.Time  `json:"created_at"`
	UpdatedAt time.Time  `json:"updated_at"`
	DeletedAt *time.Time `json:"deleted_at"`

	Department     *Department      `json:"department,omitzero" model:"belongs_to,foreign_key=department_id"`
	Position       *Position        `json:"position,omitzero" model:"belongs_to,foreign_key=position_id"`
	EmploymentType *EmploymentType  `json:"employment_type,omitzero" model:"belongs_to,foreign_key=employment_type_id"`
	Manager        *Employee        `json:"manager,omitzero" model:"belongs_to,foreign_key=manager_id"`
	User           *User            `json:"user,omitzero" model:"belongs_to,foreign_key=user_id"`
	Families       []EmployeeFamily `json:"families,omitzero" model:"has_many,foreign_key=employee_id"`
	Documents      []EmployeeDocument `json:"documents,omitzero" model:"has_many,foreign_key=employee_id"`
}

func (e Employee) FullName() string {
	if e.LastName == nil || *e.LastName == "" {
		return e.FirstName
	}

	return e.FirstName + " " + *e.LastName
}

type EmployeeFamily struct {
	model.Model

	ID           int64      `json:"id"`
	EmployeeID   int64      `json:"employee_id"`
	Name         string     `json:"name"`
	Relationship string     `json:"relationship"`
	Gender       *string    `json:"gender"`
	DateOfBirth  *date.Date `json:"date_of_birth"`
	NationalID   *string    `json:"national_id"`
	IsDependent  bool       `json:"is_dependent" db:",default"`
	CreatedAt    time.Time  `json:"created_at"`
	UpdatedAt    time.Time  `json:"updated_at"`
}

type EmployeeDocument struct {
	model.Model

	ID             int64      `json:"id"`
	EmployeeID     int64      `json:"employee_id"`
	DocumentType   string     `json:"document_type"`
	DocumentNumber *string    `json:"document_number"`
	FileURL        string     `json:"file_url"`
	ExpiresAt      *date.Date `json:"expires_at"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

type ProfileChangeRequest struct {
	model.Model

	ID              int64                    `json:"id"`
	RequestNumber   string                   `json:"request_number"`
	EmployeeID      int64                    `json:"employee_id"`
	RequestedByID   int64                    `json:"requested_by_id"`
	FieldChanges    db.JSON[map[string]any]  `json:"field_changes"`
	Reason          *string                  `json:"reason"`
	AttachmentURL   *string                  `json:"attachment_url"`
	Status          string                   `json:"status" db:",default"`
	RejectionReason *string                  `json:"rejection_reason"`
	CreatedAt       time.Time                `json:"created_at"`
	UpdatedAt       time.Time                `json:"updated_at"`

	Employee *Employee `json:"employee,omitzero" model:"belongs_to,foreign_key=employee_id"`
}

// CanViewEmployee restricts managers to themselves, direct reports, or their own department.
func CanViewEmployee(target Employee) auth.Ability[User] {
	return func(ctx context.Context, user *User) error {
		hasFull, err := user.HasAnyRole(ctx, RoleAdmin, RoleHR, RoleFinance)
		if err != nil {
			return err
		}
		if hasFull || (target.UserID != nil && *target.UserID == user.ID) {
			return auth.Allow(true)
		}

		isManager, err := user.HasRole(ctx, RoleManager)
		if err != nil {
			return err
		}
		if !isManager {
			return auth.Allow(false)
		}

		selfEmp, err := Active[Employee]().WhereEq("user_id", user.ID).First(ctx)
		if err != nil {
			return auth.Allow(false)
		}

		inTeam := (target.ManagerID != nil && *target.ManagerID == selfEmp.ID) ||
			(target.DepartmentID != nil && selfEmp.DepartmentID != nil && *target.DepartmentID == *selfEmp.DepartmentID)

		return auth.Allow(inTeam)
	}
}
