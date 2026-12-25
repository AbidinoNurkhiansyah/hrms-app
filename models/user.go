package models

import (
	"context"
	"strconv"
	"time"

	"go.laravel.com/auth"
	"go.laravel.com/mail"
	"go.laravel.com/model"
)

type User struct {
	model.Model

	ID                  int64      `json:"id"`
	Name                string     `json:"name"`
	Email               string     `json:"email"`
	EmailVerifiedAt     *time.Time `json:"email_verified_at"`
	Password            string     `json:"-"`
	RememberToken       *string    `json:"-"`
	MustChangePassword  bool       `json:"must_change_password" db:",default"`
	PasswordChangedAt   *time.Time `json:"password_changed_at"`
	FailedLoginAttempts int64      `json:"-" db:",default"`
	LockedUntil         *time.Time `json:"-"`
	LastLoginAt         *time.Time `json:"last_login_at"`
	LastLoginIP         *string    `json:"-"`
	IsActive            bool       `json:"is_active" db:",default"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
	DeletedAt           *time.Time `json:"deleted_at"`

	Roles []Role `json:"roles,omitzero" model:"belongs_to_many,table=user_roles,parent_column=user_id,related_column=role_id"`
}

var _ auth.Authenticatable = User{}

func (u User) AuthIdentifier() string {
	return strconv.FormatInt(u.ID, 10)
}

func (u User) AuthPassword() string {
	return u.Password
}

func (u User) AuthRememberToken() string {
	if u.RememberToken == nil {
		return ""
	}

	return *u.RememberToken
}

func (u User) MailAddress() mail.Address {
	return mail.Address{Name: u.Name, Email: u.Email}
}

func CurrentUser(ctx context.Context) *User {
	return auth.User[User](ctx)
}

func (u *User) IsLocked(now time.Time) bool {
	return u.LockedUntil != nil && u.LockedUntil.After(now)
}

func (u *User) RoleNames(ctx context.Context) ([]string, error) {
	roles, err := model.Query[Role]().
		Join("user_roles", "roles.id", "=", "user_roles.role_id").
		WhereEq("user_roles.user_id", u.ID).
		OrderBy("roles.name").
		Get(ctx)
	if err != nil {
		return nil, err
	}

	names := make([]string, len(roles))
	for i, r := range roles {
		names[i] = r.Name
	}

	return names, nil
}

func (u *User) PermissionNames(ctx context.Context) ([]string, error) {
	perms, err := model.Query[Permission]().
		Distinct().
		Join("role_permissions", "permissions.id", "=", "role_permissions.permission_id").
		Join("user_roles", "role_permissions.role_id", "=", "user_roles.role_id").
		WhereEq("user_roles.user_id", u.ID).
		OrderBy("permissions.name").
		Get(ctx)
	if err != nil {
		return nil, err
	}

	names := make([]string, len(perms))
	for i, p := range perms {
		names[i] = p.Name
	}

	return names, nil
}

func (u *User) HasRole(ctx context.Context, name string) (bool, error) {
	return model.Query[Role]().
		Join("user_roles", "roles.id", "=", "user_roles.role_id").
		WhereEq("user_roles.user_id", u.ID).
		WhereEq("roles.name", name).
		Exists(ctx)
}

func (u *User) HasAnyRole(ctx context.Context, names ...string) (bool, error) {
	if len(names) == 0 {
		return false, nil
	}

	vals := make([]any, len(names))
	for i, n := range names {
		vals[i] = n
	}

	return model.Query[Role]().
		Join("user_roles", "roles.id", "=", "user_roles.role_id").
		WhereEq("user_roles.user_id", u.ID).
		WhereIn("roles.name", vals).
		Exists(ctx)
}

func (u *User) HasPermission(ctx context.Context, permission string) (bool, error) {
	isAdmin, err := u.HasRole(ctx, RoleAdmin)
	if err != nil || isAdmin {
		return isAdmin, err
	}

	return model.Query[Permission]().
		Join("role_permissions", "permissions.id", "=", "role_permissions.permission_id").
		Join("user_roles", "role_permissions.role_id", "=", "user_roles.role_id").
		WhereEq("user_roles.user_id", u.ID).
		WhereEq("permissions.name", permission).
		Exists(ctx)
}
