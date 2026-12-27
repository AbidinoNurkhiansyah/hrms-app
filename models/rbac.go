package models

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"time"

	"go.laravel.com/auth"
	"go.laravel.com/model"
)

const (
	RoleAdmin    = "admin"
	RoleHR       = "HR"
	RoleManager  = "Manager"
	RoleFinance  = "Finance"
	RoleEmployee = "Employee"
)

const (
	PermUsersView          = "users.view"
	PermUsersManage        = "users.manage"
	PermRolesManage        = "roles.manage"
	PermAPIClientsManage   = "api_clients.manage"
	PermAuditView          = "audit.view"
	PermHolidaysManage     = "holidays.manage"
	PermSettingsManage     = "settings.manage"
	PermDepartmentsView    = "departments.view"
	PermDepartmentsManage  = "departments.manage"
	PermPositionsView      = "positions.view"
	PermPositionsManage    = "positions.manage"
	PermEmployeesView      = "employees.view"
	PermEmployeesCreate    = "employees.create"
	PermEmployeesEdit      = "employees.edit"
	PermEmployeesDelete    = "employees.delete"
	PermEmployeesManage    = "employees.manage"
	PermProfileChangesAppr = "profile_changes.approve"
)

type Role struct {
	model.Model

	ID          int64     `json:"id"`
	Name        string    `json:"name"`
	Description *string   `json:"description"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`

	Permissions []Permission `json:"permissions,omitzero" model:"belongs_to_many,table=role_permissions,parent_column=role_id,related_column=permission_id"`
}

type Permission struct {
	model.Model

	ID          int64     `json:"id"`
	Name        string    `json:"name"`
	Group       string    `json:"group"`
	Description *string   `json:"description"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

type APIClient struct {
	model.Model

	ID          int64      `json:"id"`
	Name        string     `json:"name"`
	ClientID    string     `json:"client_id"`
	SecretHash  string     `json:"-"`
	Scopes      []string   `json:"scopes" db:",json"`
	CreatedByID *int64     `json:"created_by_id"`
	LastUsedAt  *time.Time `json:"last_used_at"`
	IsActive    bool       `json:"is_active" db:",default"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
	DeletedAt   *time.Time `json:"deleted_at"`
}

func RequirePermission(permission string) auth.Ability[User] {
	return func(ctx context.Context, user *User) error {
		ok, err := user.HasPermission(ctx, permission)
		if err != nil {
			return err
		}

		return auth.Allow(ok)
	}
}

func GenerateAPIClientID() (string, error) {
	buf := make([]byte, 12)
	if _, err := rand.Read(buf); err != nil {
		return "", fmt.Errorf("generate api client id: %w", err)
	}

	return "hrms_" + hex.EncodeToString(buf), nil
}

func GenerateAPIClientSecret() (plain string, hashHex string, err error) {
	buf := make([]byte, 24)
	if _, err := rand.Read(buf); err != nil {
		return "", "", fmt.Errorf("generate api client secret: %w", err)
	}

	plain = "hrms_sec_" + hex.EncodeToString(buf)
	sum := sha256.Sum256([]byte(plain))

	return plain, hex.EncodeToString(sum[:]), nil
}
