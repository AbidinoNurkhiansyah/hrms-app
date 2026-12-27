package models

import (
	"time"

	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/model"
)

const (
	HolidayNational        = "national"
	HolidayCompany         = "company"
	HolidayCollectiveLeave = "collective_leave"
)

type ActivityLog struct {
	model.Model

	ID          int64                       `json:"id"`
	ActorID     *int64                      `json:"actor_id"`
	Event       string                      `json:"event"`
	SubjectType string                      `json:"subject_type"`
	SubjectID   *int64                      `json:"subject_id"`
	OldValues   *db.JSON[map[string]any]    `json:"old_values"`
	NewValues   *db.JSON[map[string]any]    `json:"new_values"`
	IPAddress   *string                     `json:"ip_address"`
	UserAgent   *string                     `json:"user_agent"`
	CreatedAt   time.Time                   `json:"created_at"`

	Actor *User `json:"actor,omitzero" model:"belongs_to,foreign_key=actor_id"`
}

func (ActivityLog) TableName() string {
	return "activity_logs"
}

type Holiday struct {
	model.Model

	ID          int64     `json:"id"`
	Date        date.Date `json:"date"`
	Name        string    `json:"name"`
	Type        string    `json:"type"`
	IsRecurring bool      `json:"is_recurring" db:",default"`
	Description *string   `json:"description"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

type Setting struct {
	model.Model

	ID          int64        `json:"id"`
	Group       string       `json:"group"`
	Key         string       `json:"key"`
	Value       db.JSON[any] `json:"value"`
	Description *string      `json:"description"`
	UpdatedByID *int64       `json:"updated_by_id"`
	CreatedAt   time.Time    `json:"created_at"`
	UpdatedAt   time.Time    `json:"updated_at"`
}
