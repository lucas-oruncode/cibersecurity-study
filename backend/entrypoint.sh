#!/bin/sh
set -e

echo "Aguardando banco de dados..."
until python manage.py shell -c "from django.db import connection; connection.ensure_connection()" >/dev/null 2>&1; do
  sleep 2
done

echo "Aplicando migrations..."
python manage.py migrate --noinput

echo "Garantindo superusuario..."
python manage.py shell -c "
from django.contrib.auth import get_user_model
import os
User = get_user_model()
username = os.environ.get('DJANGO_SUPERUSER_USERNAME')
email = os.environ.get('DJANGO_SUPERUSER_EMAIL')
password = os.environ.get('DJANGO_SUPERUSER_PASSWORD')
if username and password and not User.objects.filter(username=username).exists():
    User.objects.create_superuser(username=username, email=email or '', password=password)
"

echo "Subindo servidor..."
python manage.py runserver 0.0.0.0:8000
