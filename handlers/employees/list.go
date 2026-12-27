package employees

import (
	"strings"
	"time"

	"go.laravel.com/date"
	"go.laravel.com/model"

	"app/models"
)

type IndexFilters struct {
	Search       string `json:"search"`
	DepartmentID string `json:"department_id"`
	PositionID   string `json:"position_id"`
	Status       string `json:"status"`
	Tab          string `json:"tab"`
}

var likeEscaper = strings.NewReplacer(`\`, `\\`, `%`, `\%`, `_`, `\_`)

func (f IndexFilters) apply(q *model.Builder[models.Employee], today date.Date) *model.Builder[models.Employee] {
	if search := strings.TrimSpace(f.Search); search != "" {
		pattern := "%" + likeEscaper.Replace(search) + "%"
		q = q.WhereGroup(func(g *model.Builder[models.Employee]) *model.Builder[models.Employee] {
			return g.WhereLike("first_name", pattern, false).
				OrWhereLike("last_name", pattern, false).
				OrWhereLike("email", pattern, false).
				OrWhereLike("employee_number", pattern, false)
		})
	}

	if deptID := strings.TrimSpace(f.DepartmentID); deptID != "" {
		q = q.WhereEq("department_id", deptID)
	}

	if posID := strings.TrimSpace(f.PositionID); posID != "" {
		q = q.WhereEq("position_id", posID)
	}

	if status := strings.TrimSpace(f.Status); status != "" {
		q = q.WhereEq("employment_status", status)
	}

	switch strings.TrimSpace(f.Tab) {
	case "expiring":
		deadline := date.Of(time.Now().AddDate(0, 0, 60))
		q = q.WhereEq("is_active", true).
			WhereNotNull("contract_end_date").
			Where("contract_end_date", ">=", today).
			Where("contract_end_date", "<=", deadline)
	case "probation":
		q = q.WhereEq("is_active", true).
			WhereEq("employment_status", models.EmploymentStatusProbation)
	}

	return q
}
