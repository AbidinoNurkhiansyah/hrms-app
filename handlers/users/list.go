package users

import (
	"strings"
	"time"

	"go.laravel.com/model"

	"app/models"
)

type IndexFilters struct {
	Search string `json:"search"`
	Role   string `json:"role"`
	Status string `json:"status"`
}

type userRow struct {
	ID                  int64      `json:"id"`
	Name                string     `json:"name"`
	Email               string     `json:"email"`
	IsActive            bool       `json:"is_active"`
	MustChangePassword  bool       `json:"must_change_password"`
	IsLocked            bool       `json:"is_locked"`
	FailedLoginAttempts int64      `json:"failed_login_attempts"`
	LockedUntil         *time.Time `json:"locked_until"`
	LastLoginAt         *time.Time `json:"last_login_at"`
	Roles               []roleRef  `json:"roles"`
}

type roleRef struct {
	ID   int64  `json:"id"`
	Name string `json:"name"`
}

var likeEscaper = strings.NewReplacer(`\`, `\\`, `%`, `\%`, `_`, `\_`)

func (f IndexFilters) apply(q *model.Builder[models.User], now time.Time) *model.Builder[models.User] {
	if search := strings.TrimSpace(f.Search); search != "" {
		pattern := "%" + likeEscaper.Replace(search) + "%"
		q = q.WhereGroup(func(g *model.Builder[models.User]) *model.Builder[models.User] {
			return g.WhereLike("name", pattern, false).OrWhereLike("email", pattern, false)
		})
	}

	if role := strings.TrimSpace(f.Role); role != "" {
		q = q.WhereRelation("roles", "name", "=", role)
	}

	switch strings.TrimSpace(f.Status) {
	case "active":
		q = q.WhereEq("is_active", true).WhereGroup(func(g *model.Builder[models.User]) *model.Builder[models.User] {
			return g.WhereNull("locked_until").OrWhere("locked_until", "<=", now)
		})
	case "inactive":
		q = q.WhereEq("is_active", false)
	case "locked":
		q = q.Where("locked_until", ">", now)
	case "must_change_password":
		q = q.WhereEq("must_change_password", true)
	}

	return q
}

func newUserRow(u models.User, now time.Time) userRow {
	roles := make([]roleRef, len(u.Roles))
	for i, role := range u.Roles {
		roles[i] = roleRef{ID: role.ID, Name: role.Name}
	}

	return userRow{
		ID:                  u.ID,
		Name:                u.Name,
		Email:               u.Email,
		IsActive:            u.IsActive,
		MustChangePassword:  u.MustChangePassword,
		IsLocked:            u.IsLocked(now),
		FailedLoginAttempts: u.FailedLoginAttempts,
		LockedUntil:         u.LockedUntil,
		LastLoginAt:         u.LastLoginAt,
		Roles:               roles,
	}
}
