package employeedocuments

import (
	"crypto/rand"
	"encoding/hex"
	"net/http"
	"path"
	"path/filepath"
	"strings"

	"go.laravel.com/auth"
	"go.laravel.com/date"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/storage"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/actions"
	"app/models"
)

const (
	maxUploadSize = 5 << 20 // 5 MB
	storageDir    = "employee-documents"
)

var allowedMIMEs = map[string]string{
	"application/pdf": ".pdf",
	"image/jpeg":      ".jpg",
	"image/png":       ".png",
}

type DocumentForm struct {
	DocumentType   string      `json:"document_type"`
	DocumentNumber *string     `json:"document_number"`
	ExpiresAt      *string     `json:"expires_at"`
	File           *web.Upload `json:"file"`
}

func (f *DocumentForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.DocumentType, rule.Required, rule.Max(50)),
		rule.Field(&f.DocumentNumber, rule.Max(100)),
	)
}

func Store(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermEmployeesEdit)); err != nil {
		return web.Fail(err)
	}

	emp, err := models.ActiveFromRoute[models.Employee](r)
	if err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[DocumentForm]()
	if err != nil {
		return web.Fail(err)
	}

	if form.File == nil {
		return web.Invalid("file", "File dokumen wajib diunggah.")
	}
	if form.File.Size > maxUploadSize {
		return web.Invalid("file", "Ukuran file maksimal 5MB.")
	}

	ext, ok := allowedMIMEs[form.File.ContentType()]
	if !ok {
		return web.Invalid("file", "Format file harus PDF, JPG, atau PNG.")
	}

	var expiresAt *date.Date
	if form.ExpiresAt != nil && strings.TrimSpace(*form.ExpiresAt) != "" {
		parsed, err := date.Parse(strings.TrimSpace(*form.ExpiresAt))
		if err != nil {
			return web.Invalid("expires_at", "Format tanggal kedaluwarsa tidak valid.")
		}
		expiresAt = &parsed
	}

	buf := make([]byte, 16)
	if _, err := rand.Read(buf); err != nil {
		return web.Fail(err)
	}
	filename := hex.EncodeToString(buf) + ext

	storedPath, err := form.File.StoreAs(r, storage.From(r), storageDir, filename)
	if err != nil {
		return web.Fail(err)
	}

	var docNumber *string
	if form.DocumentNumber != nil && strings.TrimSpace(*form.DocumentNumber) != "" {
		trimmed := strings.TrimSpace(*form.DocumentNumber)
		docNumber = &trimmed
	}

	doc := models.EmployeeDocument{
		EmployeeID:     emp.ID,
		DocumentType:   strings.TrimSpace(form.DocumentType),
		DocumentNumber: docNumber,
		FileURL:        filename,
		ExpiresAt:      expiresAt,
	}
	if err := model.Create(r, &doc); err != nil {
		_ = storage.Delete(r, storedPath)
		return web.Fail(err)
	}

	if err := actions.RecordAudit(r, "created", "employee_document", &doc.ID, nil, map[string]any{
		"employee_id": emp.ID, "document_type": doc.DocumentType,
	}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Dokumen berhasil diunggah.")

	return web.RedirectRoute("employees.show", &emp)
}

func loadViewableDocument(r *web.Request) (models.EmployeeDocument, *web.Response) {
	if err := auth.Authorize(r, models.RequirePermission(models.PermEmployeesView)); err != nil {
		return models.EmployeeDocument{}, web.Fail(err)
	}

	emp, err := models.ActiveFromRoute[models.Employee](r)
	if err != nil {
		return models.EmployeeDocument{}, web.Fail(err)
	}
	if err := auth.Authorize(r, models.CanViewEmployee(emp)); err != nil {
		return models.EmployeeDocument{}, web.Fail(err)
	}

	doc, err := model.Query[models.EmployeeDocument]().
		WhereEq("id", r.PathValue("document")).
		WhereEq("employee_id", emp.ID).
		First(r)
	if err != nil {
		return models.EmployeeDocument{}, web.Abort(http.StatusNotFound)
	}

	return doc, nil
}

func Show(r *web.Request) *web.Response {
	doc, failResp := loadViewableDocument(r)
	if failResp != nil {
		return failResp
	}

	return web.DiskFile(storage.From(r), path.Join(storageDir, filepath.Base(doc.FileURL)))
}

func Download(r *web.Request) *web.Response {
	doc, failResp := loadViewableDocument(r)
	if failResp != nil {
		return failResp
	}

	storedPath := path.Join(storageDir, filepath.Base(doc.FileURL))

	return web.DiskDownload(storage.From(r), storedPath, doc.DocumentType+filepath.Ext(doc.FileURL))
}

func Destroy(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermEmployeesEdit)); err != nil {
		return web.Fail(err)
	}

	emp, err := models.ActiveFromRoute[models.Employee](r)
	if err != nil {
		return web.Fail(err)
	}
	if err := auth.Authorize(r, models.CanViewEmployee(emp)); err != nil {
		return web.Fail(err)
	}

	doc, err := model.Query[models.EmployeeDocument]().
		WhereEq("id", r.PathValue("document")).
		WhereEq("employee_id", emp.ID).
		First(r)
	if err != nil {
		return web.Fail(err)
	}

	_ = storage.Delete(r, path.Join(storageDir, filepath.Base(doc.FileURL)))

	if err := model.Delete(r, &doc); err != nil {
		return web.Fail(err)
	}

	if err := actions.RecordAudit(r, "deleted", "employee_document", &doc.ID, map[string]any{
		"employee_id": emp.ID, "document_type": doc.DocumentType,
	}, nil); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Dokumen berhasil dihapus.")

	return web.RedirectRoute("employees.show", &emp)
}
