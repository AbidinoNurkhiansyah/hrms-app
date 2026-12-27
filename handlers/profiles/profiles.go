package profiles

import (
	"crypto/rand"
	"encoding/hex"
	"fmt"
	"time"

	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/actions"
	"app/models"
)

var allowedChangeFields = map[string]bool{
	"phone":                          true,
	"mobile":                         true,
	"address":                        true,
	"city":                           true,
	"state":                          true,
	"postal_code":                    true,
	"bank_name":                      true,
	"bank_account_number":            true,
	"bank_account_name":              true,
	"emergency_contact_name":         true,
	"emergency_contact_relationship": true,
	"emergency_contact_phone":        true,
}

type ChangeRequestForm struct {
	FieldChanges map[string]any `json:"field_changes"`
	Reason       *string        `json:"reason"`
}

func (f *ChangeRequestForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.FieldChanges, rule.Required),
		rule.Field(&f.Reason, rule.Max(500)),
	)
}

func Show(r *web.Request) *web.Response {
	user := models.CurrentUser(r)

	emp, err := models.Active[models.Employee]().
		With("department", "position", "employment_type", "manager", "families").
		WhereEq("user_id", user.ID).
		First(r)
	if err != nil {
		return inertia.Render("Profile/Index", inertia.Props{
			"employee":       nil,
			"changeRequests": []models.ProfileChangeRequest{},
		})
	}

	requests, err := model.Query[models.ProfileChangeRequest]().
		WhereEq("employee_id", emp.ID).
		OrderByDesc("id").
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Profile/Index", inertia.Props{
		"employee":       emp,
		"changeRequests": requests,
	})
}

func StoreChangeRequest(r *web.Request) *web.Response {
	user := models.CurrentUser(r)

	emp, err := models.Active[models.Employee]().WhereEq("user_id", user.ID).First(r)
	if err != nil {
		return web.Invalid("employee", "Akun Anda belum terhubung dengan data pegawai.")
	}

	form, err := r.Validate[ChangeRequestForm]()
	if err != nil {
		return web.Fail(err)
	}

	filtered := make(map[string]any)
	for k, v := range form.FieldChanges {
		if allowedChangeFields[k] {
			filtered[k] = v
		}
	}
	if len(filtered) == 0 {
		return web.Invalid("field_changes", "Tidak ada field yang diizinkan untuk diubah melalui self-service.")
	}

	randBuf := make([]byte, 2)
	_, _ = rand.Read(randBuf)
	reqNumber := fmt.Sprintf("PCR-%s-%s", time.Now().Format("200601"), hex.EncodeToString(randBuf))

	req := models.ProfileChangeRequest{
		RequestNumber: reqNumber,
		EmployeeID:    emp.ID,
		RequestedByID: user.ID,
		FieldChanges:  db.NewJSON(filtered),
		Reason:        form.Reason,
		Status:        models.ProfileChangePending,
	}
	if err := model.Create(r, &req); err != nil {
		return web.Fail(err)
	}

	if err := actions.RecordAudit(r, "created", "profile_change_request", &req.ID, nil, map[string]any{
		"employee_id": emp.ID, "request_number": req.RequestNumber, "fields": filtered,
	}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Pengajuan perubahan profil berhasil dikirim.")

	return web.RedirectRoute("profile.show")
}
