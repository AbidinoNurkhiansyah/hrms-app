package actions

import (
	"context"
	"strings"

	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

var sensitiveKeys = map[string]struct{}{
	"password":      {},
	"secret":        {},
	"secret_hash":   {},
	"mfa_secret":    {},
	"remember_token": {},
	"token":         {},
}

func maskValues(values map[string]any) *db.JSON[map[string]any] {
	if len(values) == 0 {
		return nil
	}

	masked := make(map[string]any, len(values))
	for k, v := range values {
		if _, secret := sensitiveKeys[strings.ToLower(k)]; secret {
			masked[k] = "[REDACTED]"
		} else {
			masked[k] = v
		}
	}

	j := db.NewJSON(masked)
	return &j
}

// RecordAudit writes an append-only audit entry, masking sensitive fields.
func RecordAudit(
	ctx context.Context,
	event string,
	subjectType string,
	subjectID *int64,
	oldValues map[string]any,
	newValues map[string]any,
) error {
	entry := models.ActivityLog{
		Event:       event,
		SubjectType: subjectType,
		SubjectID:   subjectID,
		OldValues:   maskValues(oldValues),
		NewValues:   maskValues(newValues),
		CreatedAt:   date.Now(ctx),
	}

	if r, ok := ctx.(*web.Request); ok {
		if actor := models.CurrentUser(r); actor != nil {
			id := actor.ID
			entry.ActorID = &id
		}
		ip := r.IP()
		ua := r.Header.Get("User-Agent")
		entry.IPAddress = &ip
		if ua != "" {
			entry.UserAgent = &ua
		}
	}

	return model.Create(ctx, &entry)
}
