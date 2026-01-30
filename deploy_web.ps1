# Define variables
$projectPath = "D:\Tandemloop\Projects\Tandemloop Drops\Karya Mobile\WIP\karya_admin"
$deployPath = "D:\Tandemloop\Projects\Tandemloop Drops\Karya Mobile\WIP\karya_admin_deploy"
$distPath = "$projectPath\dist\karya_admin\browser"
$zipName = "dist.zip"
$zipPath = "$deployPath\$zipName"
$tempDistPath = "$deployPath\dist"
$appVersion = Read-Host "Enter the app version (e.g., 1.2.3): "

# Navigate to project directory and build
Write-Output "Building the project..."
cd $projectPath
ng build

# Check if build was successful
if ($?) {
    Write-Output "Build successful. Renaming 'browser' folder to 'dist'..."

    # Remove existing 'dist' folder in the deploy path, if it exists
    if (Test-Path $tempDistPath) {
        Remove-Item -Recurse -Force $tempDistPath
    }

    # Copy the 'browser' folder and rename it to 'dist'
    Copy-Item -Recurse -Path $distPath -Destination $tempDistPath

    # Remove existing zip file if it exists
    if (Test-Path $zipPath) {
        Remove-Item $zipPath
    }

    # Create the zip file with the 'dist' folder at the root
    Write-Output "Creating zip file..."
    Compress-Archive -Path $tempDistPath -DestinationPath $zipPath

    # Clean up the temporary 'dist' folder
    Write-Output "Cleaning up temporary folder..."
    Remove-Item -Recurse -Force $tempDistPath

    # Perform Git operations
    Write-Output "Performing Git operations..."
    cd $deployPath
    git checkout prod
    git pull
    git add .
    git commit -m $appVersion
    git push

    Write-Output "Deployment script completed successfully."
}
else {
    Write-Output "Build failed. Exiting script."
}
