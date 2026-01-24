# Diario HHHHHMM - Persistencia en la Nube

Un diario simple para almacenar registros de calidad de vida de mascotas (escala HHHHHMM). Esta versión incluye integración opcional con **Supabase** para guardar tus datos en la nube y acceder desde cualquier dispositivo mediante tu cuenta de Google.

## Configuración de Supabase (Opcional)

Si deseas sincronizar tus datos entre dispositivos, sigue estos pasos para configurar tu propia infraestructura gratuita en Supabase:

### 1. Crear un Proyecto
1. Ve a [supabase.com](https://supabase.com/) y crea un proyecto gratuito.
2. Copia la `Project URL` y la `API Key (anon/public)` desde la sección **Settings > API**.
3. Pégalas en el archivo `index.html` donde dice `TU_SUPABASE_URL` y `TU_SUPABASE_ANON_KEY`.

### 2. Configurar la Base de Datos
Ve al **SQL Editor** en tu panel de Supabase y ejecuta el siguiente código para crear la tabla y configurar la seguridad:

```sql
-- 1. Crear la tabla de historial
create table history (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  user_id uuid references auth.users not null,
  date text,
  total int,
  scores jsonb,
  observations text
);

-- 2. Habilitar la seguridad (RLS)
alter table history enable row level security;

-- 3. Política: Ver solo registros propios
create policy "Los usuarios ven sus propios registros"
on history for select
using ( auth.uid() = user_id );

-- 4. Política: Insertar solo registros propios
create policy "Los usuarios insertan sus propios registros"
on history for insert
with check ( auth.uid() = user_id );

-- 5. Política: Borrar solo registros propios
create policy "Los usuarios borran sus propios registros"
on history for delete
using ( auth.uid() = user_id );
```

### 3. Habilitar Autenticación con Google
1. En Supabase, ve a **Authentication > Providers**.
2. Habilita **Google**.
3. Sigue las instrucciones para configurar el `Client ID` y `Client Secret` desde la consola de Google Cloud.
4. Asegúrate de añadir la `Callback URL` que te proporciona Supabase en tu configuración de Google Cloud.

## Seguridad
Este proyecto utiliza **Row Level Security (RLS)**. Aunque la URL de Supabase y la llave Anónima son visibles en el código HTML, nadie puede leer ni modificar los datos de otros usuarios. Supabase verifica la identidad del usuario a través de Google antes de permitir cualquier operación en la base de datos.

## Uso Local
Si no configuras Supabase, la aplicación seguirá funcionando normalmente guardando los datos únicamente en la memoria local (`localStorage`) de tu navegador actual.
