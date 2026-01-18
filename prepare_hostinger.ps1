# Hostinger Deployment Preparation Script

$ErrorActionPreference = "Stop"

$baseDir = "d:\Projects_company\Flysol Web2\Unified"
$deployDir = "$baseDir\hostinger_deploy"

Write-Host "Starting Hostinger Deployment Preparation..."

# 1. Clean previous deployment
if (Test-Path $deployDir) {
    Write-Host "Cleaning previous deployment folder..."
    Remove-Item -Path $deployDir -Recurse -Force
}
New-Item -ItemType Directory -Path $deployDir | Out-Null
New-Item -ItemType Directory -Path "$deployDir\uploads" | Out-Null
New-Item -ItemType Directory -Path "$deployDir\backend-api" | Out-Null
New-Item -ItemType Directory -Path "$deployDir\admin" | Out-Null

# 2. Build Frontend
Write-Host "Building Frontend..."
Set-Location "$baseDir\frontend"
cmd /c "npm run build"
if ($LASTEXITCODE -ne 0) { throw "Frontend build failed" }

# Copy Frontend to root
Write-Host "Copying Frontend files..."
Copy-Item -Path "$baseDir\frontend\dist\*" -Destination "$deployDir" -Recurse

# 3. Build Admin
Write-Host "Building Admin Panel..."
Set-Location "$baseDir\admin"
cmd /c "npm run build"
if ($LASTEXITCODE -ne 0) { throw "Admin build failed" }

# Copy Admin to /admin
Write-Host "Copying Admin files..."
Copy-Item -Path "$baseDir\admin\dist\*" -Destination "$deployDir\admin" -Recurse

# 4. Copy Backend
Write-Host "Copying Backend API..."
Copy-Item -Path "$baseDir\backend\api\*.php" -Destination "$deployDir\backend-api"
# Copy .sql files just in case
Copy-Item -Path "$baseDir\backend\api\*.sql" -Destination "$deployDir\backend-api" -ErrorAction SilentlyContinue

# 5. Create .htaccess for Frontend (Root)
$htaccessFrontend = @"
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
"@
Set-Content -Path "$deployDir\.htaccess" -Value $htaccessFrontend

# 6. Create .htaccess for Admin (Subdirectory)
$htaccessAdmin = @"
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /admin/
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /admin/index.html [L]
</IfModule>
"@
Set-Content -Path "$deployDir\admin\.htaccess" -Value $htaccessAdmin

# 7. Create README
$readme = @"
# Hostinger Deployment Guide

1. Upload the contents of 'hostinger_deploy' to your 'public_html' folder on Hostinger.
   - The file structure in public_html should look like:
     - admin/
     - assets/ (from frontend)
     - backend-api/
     - uploads/
     - .htaccess
     - index.html
     - vite.svg (if present)

2. Create a MySQL Database on Hostinger.
3. Import the SQL schema files found in 'backend-api/' (e.g., DATABASE_SCHEMA_*.sql, ensure-schema.php logic) into your database.
   - You can run the schema scripts or manually import if you have a full dump.

4. **CRITICAL**: Edit 'backend-api/db_config.php' on the server:
   - Update `$host, `$dbname, `$username, `$password with your Hostinger database details.

5. Ensure the 'uploads' folder has Write permissions (777 or 755 depending on server config).

6. Verify the website:
   - Frontend: https://yourdomain.com
   - Admin: https://yourdomain.com/admin
   - API: https://yourdomain.com/backend-api/test-db-connection.php

Note: API base URL is hardcoded as relative '/backend-api' in the frontend, so it should work automatically if folder is named 'backend-api'.
"@
Set-Content -Path "$deployDir\README.txt" -Value $readme

Write-Host "Deployment preparation complete! Folder: $deployDir"
