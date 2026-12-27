package models

import (
	"go.laravel.com/model"
)

// Active returns a query builder scoped to non-soft-deleted rows.
func Active[T any]() *model.Builder[T] {
	return model.Query[T]().WhereNull("deleted_at")
}

// ActiveExists returns an Exists validation rule restricted to non-soft-deleted rows.
func ActiveExists[T any](column ...string) model.ExistsRule[T] {
	return model.Exists[T](column...).WhereGroup(func(q *model.Builder[T]) *model.Builder[T] {
		return q.WhereNull("deleted_at")
	})
}

// ActiveFromRoute resolves a non-soft-deleted model from the route parameter.
func ActiveFromRoute[T any](r model.Request, param ...string) (T, error) {
	return Active[T]().FromRoute(r, param...)
}
