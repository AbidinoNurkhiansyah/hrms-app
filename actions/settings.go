package actions

import (
	"context"

	"go.laravel.com/model"

	"app/models"
)

func GetSetting(ctx context.Context, key string, fallback any) any {
	setting, err := model.Query[models.Setting]().WhereEq("key", key).First(ctx)
	if err != nil {
		return fallback
	}

	return setting.Value.V
}
