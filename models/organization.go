package models

import (
	"time"

	"go.laravel.com/model"
)

type Department struct {
	model.Model

	ID          int64      `json:"id"`
	Code        string     `json:"code"`
	Name        string     `json:"name"`
	Type        *string    `json:"type"`
	Description *string    `json:"description"`
	ParentID    *int64     `json:"parent_id"`
	ManagerID   *int64     `json:"manager_id"`
	IsActive    bool       `json:"is_active" db:",default"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
	DeletedAt   *time.Time `json:"deleted_at"`

	Parent *Department `json:"parent,omitzero" model:"belongs_to,foreign_key=parent_id"`
}

type Position struct {
	model.Model

	ID           int64      `json:"id"`
	Code         string     `json:"code"`
	Name         string     `json:"name"`
	Description  *string    `json:"description"`
	Level        int64      `json:"level" db:",default"`
	MinSalary    *int64     `json:"min_salary"`
	MaxSalary    *int64     `json:"max_salary"`
	DepartmentID *int64     `json:"department_id"`
	IsActive     bool       `json:"is_active" db:",default"`
	CreatedAt    time.Time  `json:"created_at"`
	UpdatedAt    time.Time  `json:"updated_at"`
	DeletedAt    *time.Time `json:"deleted_at"`

	Department *Department `json:"department,omitzero" model:"belongs_to,foreign_key=department_id"`
}

type EmploymentType struct {
	model.Model

	ID                     int64      `json:"id"`
	Code                   string     `json:"code"`
	Name                   string     `json:"name"`
	Description            *string    `json:"description"`
	IsPermanent            bool       `json:"is_permanent" db:",default"`
	IncludeInPayroll       bool       `json:"include_in_payroll" db:",default"`
	ContractDurationMonths *int64     `json:"contract_duration_months"`
	IsActive               bool       `json:"is_active" db:",default"`
	CreatedAt              time.Time  `json:"created_at"`
	UpdatedAt              time.Time  `json:"updated_at"`
	DeletedAt              *time.Time `json:"deleted_at"`
}
