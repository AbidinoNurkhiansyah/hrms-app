package mails

import (
	"context"
	"fmt"
	"net"
	"net/smtp"

	"go.laravel.com/mail"
)

type SMTP struct {
	Host string
	Port string
	User string
	Pass string
}

func (s SMTP) Send(ctx context.Context, email *mail.Email) error {
	if s.Host == "" {
		return fmt.Errorf("smtp: SMTP_HOST is not configured")
	}

	port := s.Port
	if port == "" {
		port = "587"
	}

	raw, err := email.MIME(ctx)
	if err != nil {
		return fmt.Errorf("smtp: render mime: %w", err)
	}

	recipients := make([]string, 0, len(email.To)+len(email.CC)+len(email.BCC))
	for _, a := range email.To {
		recipients = append(recipients, a.Email)
	}
	for _, a := range email.CC {
		recipients = append(recipients, a.Email)
	}
	for _, a := range email.BCC {
		recipients = append(recipients, a.Email)
	}

	var auth smtp.Auth
	if s.User != "" || s.Pass != "" {
		auth = smtp.PlainAuth("", s.User, s.Pass, s.Host)
	}

	addr := net.JoinHostPort(s.Host, port)
	if err := smtp.SendMail(addr, auth, email.From.Email, recipients, raw); err != nil {
		return fmt.Errorf("smtp: send mail: %w", err)
	}

	return nil
}
