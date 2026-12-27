package employees

import (
	"context"
	"strings"

	"go.laravel.com/date"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"

	"app/models"
)

type EmployeeForm struct {
	EmployeeNumber string  `json:"employee_number"`
	UserID         *int64  `json:"user_id"`
	FirstName      string  `json:"first_name"`
	LastName       *string `json:"last_name"`
	Email          string  `json:"email" transform:"lowercase"`
	Phone          *string `json:"phone"`
	Mobile         *string `json:"mobile"`
	PlaceOfBirth   *string `json:"place_of_birth"`
	DateOfBirth    *string `json:"date_of_birth"`
	Gender         *string `json:"gender"`
	Religion       *string `json:"religion"`
	BloodType      *string `json:"blood_type"`
	MaritalStatus  *string `json:"marital_status"`
	PTKPStatus     *string `json:"ptkp_status"`
	NationalID     *string `json:"national_id"`
	TaxID          *string `json:"tax_id"`
	Address        *string `json:"address"`
	City           *string `json:"city"`
	State          *string `json:"state"`
	PostalCode     *string `json:"postal_code"`
	Country        string  `json:"country"`

	DepartmentID      *int64  `json:"department_id"`
	PositionID        *int64  `json:"position_id"`
	EmploymentTypeID  *int64  `json:"employment_type_id"`
	ManagerID         *int64  `json:"manager_id"`
	JoinDate          *string `json:"join_date"`
	ContractStartDate *string `json:"contract_start_date"`
	ContractEndDate   *string `json:"contract_end_date"`
	EmploymentStatus  string  `json:"employment_status"`

	BasicSalary       int64   `json:"basic_salary"`
	BankName          *string `json:"bank_name"`
	BankAccountNumber *string `json:"bank_account_number"`
	BankAccountName   *string `json:"bank_account_name"`

	EmergencyContactName         *string `json:"emergency_contact_name"`
	EmergencyContactRelationship *string `json:"emergency_contact_relationship"`
	EmergencyContactPhone        *string `json:"emergency_contact_phone"`

	IsActive bool `json:"is_active"`
}

var employmentStatuses = []string{
	models.EmploymentStatusActive,
	models.EmploymentStatusProbation,
	models.EmploymentStatusContract,
	models.EmploymentStatusResigned,
	models.EmploymentStatusTerminated,
	models.EmploymentStatusRetired,
}

func validationRules(f *EmployeeForm, ignore *models.Employee) []validation.FieldRules {
	numUnique := model.Unique[models.Employee]()
	emailUnique := model.Unique[models.Employee]()
	nikUnique := model.Unique[models.Employee]()
	npwpUnique := model.Unique[models.Employee]()
	if ignore != nil {
		numUnique = numUnique.Ignore(*ignore)
		emailUnique = emailUnique.Ignore(*ignore)
		nikUnique = nikUnique.Ignore(*ignore)
		npwpUnique = npwpUnique.Ignore(*ignore)
	}

	return []validation.FieldRules{
		rule.Field(&f.EmployeeNumber, rule.Required, rule.Max(20), numUnique),
		rule.Field(&f.FirstName, rule.Required, rule.Max(100)),
		rule.Field(&f.LastName, rule.Max(100)),
		rule.Field(&f.Email, rule.Required, rule.Email, rule.Max(150), emailUnique),
		rule.Field(&f.NationalID, rule.When(nonEmptyPtr(f.NationalID), rule.Max(30), nikUnique)),
		rule.Field(&f.TaxID, rule.When(nonEmptyPtr(f.TaxID), rule.Max(30), npwpUnique)),
		rule.Field(&f.UserID, rule.When(f.UserID != nil, models.ActiveExists[models.User]())),
		rule.Field(&f.DepartmentID, rule.When(f.DepartmentID != nil, models.ActiveExists[models.Department]())),
		rule.Field(&f.PositionID, rule.When(f.PositionID != nil, models.ActiveExists[models.Position]())),
		rule.Field(&f.EmploymentTypeID, rule.When(f.EmploymentTypeID != nil, models.ActiveExists[models.EmploymentType]())),
		rule.Field(&f.ManagerID, rule.When(f.ManagerID != nil, models.ActiveExists[models.Employee]())),
		rule.Field(&f.EmploymentStatus, rule.Required, rule.In(employmentStatuses...)),
		rule.Field(&f.BasicSalary, rule.Min(0)),
	}
}

func nonEmptyPtr(s *string) bool {
	return s != nil && strings.TrimSpace(*s) != ""
}

func cleanPtr(s *string) *string {
	if s == nil {
		return nil
	}
	trimmed := strings.TrimSpace(*s)
	if trimmed == "" {
		return nil
	}
	return &trimmed
}

func parseOptDate(s *string) (*date.Date, error) {
	cleaned := cleanPtr(s)
	if cleaned == nil {
		return nil, nil
	}
	d, err := date.Parse(*cleaned)
	if err != nil {
		return nil, err
	}
	return &d, nil
}

func (f *EmployeeForm) applyTo(e *models.Employee) (string, error) {
	dob, err := parseOptDate(f.DateOfBirth)
	if err != nil {
		return "date_of_birth", err
	}
	joinDate, err := parseOptDate(f.JoinDate)
	if err != nil {
		return "join_date", err
	}
	contractStart, err := parseOptDate(f.ContractStartDate)
	if err != nil {
		return "contract_start_date", err
	}
	contractEnd, err := parseOptDate(f.ContractEndDate)
	if err != nil {
		return "contract_end_date", err
	}

	country := strings.TrimSpace(f.Country)
	if country == "" {
		country = "Indonesia"
	}

	e.EmployeeNumber = strings.TrimSpace(f.EmployeeNumber)
	e.UserID = f.UserID
	e.FirstName = strings.TrimSpace(f.FirstName)
	e.LastName = cleanPtr(f.LastName)
	e.Email = strings.TrimSpace(f.Email)
	e.Phone = cleanPtr(f.Phone)
	e.Mobile = cleanPtr(f.Mobile)
	e.PlaceOfBirth = cleanPtr(f.PlaceOfBirth)
	e.DateOfBirth = dob
	e.Gender = cleanPtr(f.Gender)
	e.Religion = cleanPtr(f.Religion)
	e.BloodType = cleanPtr(f.BloodType)
	e.MaritalStatus = cleanPtr(f.MaritalStatus)
	e.PTKPStatus = cleanPtr(f.PTKPStatus)
	e.NationalID = cleanPtr(f.NationalID)
	e.TaxID = cleanPtr(f.TaxID)
	e.Address = cleanPtr(f.Address)
	e.City = cleanPtr(f.City)
	e.State = cleanPtr(f.State)
	e.PostalCode = cleanPtr(f.PostalCode)
	e.Country = country
	e.DepartmentID = f.DepartmentID
	e.PositionID = f.PositionID
	e.EmploymentTypeID = f.EmploymentTypeID
	e.ManagerID = f.ManagerID
	e.JoinDate = joinDate
	e.ContractStartDate = contractStart
	e.ContractEndDate = contractEnd
	e.EmploymentStatus = f.EmploymentStatus
	e.BasicSalary = f.BasicSalary
	e.BankName = cleanPtr(f.BankName)
	e.BankAccountNumber = cleanPtr(f.BankAccountNumber)
	e.BankAccountName = cleanPtr(f.BankAccountName)
	e.EmergencyContactName = cleanPtr(f.EmergencyContactName)
	e.EmergencyContactRelationship = cleanPtr(f.EmergencyContactRelationship)
	e.EmergencyContactPhone = cleanPtr(f.EmergencyContactPhone)
	e.IsActive = f.IsActive

	return "", nil
}

func loadOptions(ctx context.Context) (inertia.Props, error) {
	departments, err := models.Active[models.Department]().WhereEq("is_active", true).OrderBy("name").OrderBy("id").Get(ctx)
	if err != nil {
		return nil, err
	}
	positions, err := models.Active[models.Position]().WhereEq("is_active", true).OrderBy("level").OrderBy("name").OrderBy("id").Get(ctx)
	if err != nil {
		return nil, err
	}
	employmentTypes, err := models.Active[models.EmploymentType]().WhereEq("is_active", true).OrderBy("name").OrderBy("id").Get(ctx)
	if err != nil {
		return nil, err
	}
	managers, err := models.Active[models.Employee]().WhereEq("is_active", true).OrderBy("first_name").OrderBy("id").Get(ctx)
	if err != nil {
		return nil, err
	}
	users, err := models.Active[models.User]().WhereEq("is_active", true).OrderBy("name").OrderBy("id").Get(ctx)
	if err != nil {
		return nil, err
	}

	return inertia.Props{
		"departments":     departments,
		"positions":       positions,
		"employmentTypes": employmentTypes,
		"managers":        managers,
		"users":           users,
	}, nil
}
