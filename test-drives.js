const { exec } = require('child_process')

console.log('Testing drive detection with PowerShell...')

exec('powershell -Command "Get-PSDrive -PSProvider FileSystem | Select-Object Name,Used,Free | ConvertTo-Json"', (error, stdout) => {
  if (error) {
    console.error('Error:', error)
    return
  }
  
  console.log('Raw output:')
  console.log(stdout)
  console.log('\n---\n')
  
  try {
    const drivesData = JSON.parse(stdout)
    console.log('Parsed drives data:', JSON.stringify(drivesData, null, 2))
    
    const drives = []
    drivesData.forEach(drive => {
      console.log('Processing drive:', drive)
      if (drive.Name && drive.Name.match(/^[A-Z]$/)) {
        drives.push({
          name: drive.Name + ':',
          label: 'Local Disk',
          size: drive.Used || 0,
          freeSpace: drive.Free || 0,
        })
      }
    })
    
    console.log('\n---\n')
    console.log('Final drives:', JSON.stringify(drives, null, 2))
  } catch (parseError) {
    console.error('Error parsing drives data:', parseError)
  }
})