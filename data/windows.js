FICHES.push(
{
  cat: "Windows / AD", titre: "IP fixe + renommer un serveur (PowerShell)",
  tags: ["ip", "statique", "dns", "renommer", "serveur"],
  texte: "Get-NetAdapter pour trouver le nom ou l'index de la carte. Le DNS d'un DC = sa propre IP (ou 127.0.0.1).",
  code: [
`Get-NetAdapter
New-NetIPAddress -InterfaceAlias "Ethernet" -IPAddress 192.168.10.1 -PrefixLength 24 -DefaultGateway 192.168.10.254
Set-DnsClientServerAddress -InterfaceAlias "Ethernet" -ServerAddresses 192.168.10.1
Rename-Computer -NewName SRV-DC01 -Restart`]
},
{
  cat: "Windows / AD", titre: "Installer AD DS + créer une forêt",
  tags: ["ad", "ad ds", "forêt", "domaine", "promotion", "dc"],
  texte: "Installe le rôle puis promeut en contrôleur de domaine (le DNS est installé avec). Le serveur redémarre.",
  code: [
`Install-WindowsFeature AD-Domain-Services -IncludeManagementTools
Install-ADDSForest -DomainName "entreprise.local" -DomainNetbiosName "ENTREPRISE" -InstallDns`,
`Install-ADDSDomainController -DomainName "entreprise.local" -InstallDns -Credential (Get-Credential)`]
},
{
  cat: "Windows / AD", titre: "Joindre un poste au domaine",
  tags: ["jonction", "domaine", "client", "add-computer"],
  texte: "Le DNS du poste DOIT pointer vers le DC, sinon « domaine introuvable ».",
  code: [
`Set-DnsClientServerAddress -InterfaceAlias "Ethernet" -ServerAddresses 192.168.10.1
Add-Computer -DomainName "entreprise.local" -Credential ENTREPRISE\\Administrateur -Restart`]
},
{
  cat: "Windows / AD", titre: "OU, utilisateurs et groupes (AGDLP)",
  tags: ["ou", "utilisateur", "groupe", "agdlp", "new-aduser"],
  texte: "AGDLP : comptes (A) → groupe Global (G) → groupe Domaine Local (DL) → Permission (P) sur le partage.",
  code: [
`New-ADOrganizationalUnit -Name "Compta" -Path "DC=entreprise,DC=local"
New-ADUser -Name "Jean Dupont" -SamAccountName jdupont -UserPrincipalName jdupont@entreprise.local -Path "OU=Compta,DC=entreprise,DC=local" -AccountPassword (Read-Host -AsSecureString "Mdp") -Enabled $true -ChangePasswordAtLogon $true
New-ADGroup -Name "GG_Compta" -GroupScope Global -Path "OU=Compta,DC=entreprise,DC=local"
New-ADGroup -Name "DL_Compta_RW" -GroupScope DomainLocal -Path "OU=Compta,DC=entreprise,DC=local"
Add-ADGroupMember GG_Compta -Members jdupont
Add-ADGroupMember DL_Compta_RW -Members GG_Compta`]
},
{
  cat: "Windows / AD", titre: "Import d'utilisateurs depuis un CSV",
  tags: ["csv", "import", "script", "utilisateurs", "boucle"],
  texte: "CSV avec en-tête : Prenom;Nom;Login;OU. Délimiteur ; si le CSV vient d'Excel français.",
  code: [
`$users = Import-Csv C:\\users.csv -Delimiter ";"
foreach ($u in $users) {
  New-ADUser -Name "$($u.Prenom) $($u.Nom)" -GivenName $u.Prenom -Surname $u.Nom \`
    -SamAccountName $u.Login -UserPrincipalName "$($u.Login)@entreprise.local" \`
    -Path $u.OU -AccountPassword (ConvertTo-SecureString "P@ssw0rd!2027" -AsPlainText -Force) \`
    -Enabled $true -ChangePasswordAtLogon $true
}`]
},
{
  cat: "Windows / AD", titre: "DNS Windows : zones et enregistrements",
  tags: ["dns", "zone", "inverse", "enregistrement", "a", "redirecteur"],
  texte: "Zone inverse = IP → nom (PTR). Redirecteur = où envoyer les requêtes Internet.",
  code: [
`Add-DnsServerPrimaryZone -NetworkId "192.168.10.0/24" -ReplicationScope Domain
Add-DnsServerResourceRecordA -ZoneName "entreprise.local" -Name "srv-web" -IPv4Address 192.168.10.5 -CreatePtr
Add-DnsServerForwarder -IPAddress 8.8.8.8
Get-DnsServerResourceRecord -ZoneName "entreprise.local"`,
`nslookup srv-web.entreprise.local
nslookup 192.168.10.5`]
},
{
  cat: "Windows / AD", titre: "DHCP Windows : rôle, autorisation, étendue",
  tags: ["dhcp", "étendue", "scope", "autoriser", "options"],
  texte: "Ordre : installer → AUTORISER dans l'AD → créer l'étendue → options (003 passerelle, 006 DNS, 015 domaine).",
  code: [
`Install-WindowsFeature DHCP -IncludeManagementTools
Add-DhcpServerInDC -DnsName srv-dc01.entreprise.local -IPAddress 192.168.10.1
Add-DhcpServerv4Scope -Name "LAN" -StartRange 192.168.10.100 -EndRange 192.168.10.200 -SubnetMask 255.255.255.0
Set-DhcpServerv4OptionValue -ScopeId 192.168.10.0 -Router 192.168.10.254 -DnsServer 192.168.10.1 -DnsDomain entreprise.local
Add-DhcpServerv4Reservation -ScopeId 192.168.10.0 -IPAddress 192.168.10.50 -ClientId "00-15-5D-01-02-03"
Get-DhcpServerv4Lease -ScopeId 192.168.10.0`]
},
{
  cat: "Windows / AD", titre: "Basculement DHCP (failover)",
  tags: ["dhcp", "failover", "redondance", "haute disponibilité"],
  texte: "Deux serveurs DHCP qui se partagent l'étendue (LoadBalance 50/50) ou secours (HotStandby).",
  code: [
`Add-DhcpServerv4Failover -Name "FO-LAN" -PartnerServer srv-dc02.entreprise.local -ScopeId 192.168.10.0 -LoadBalancePercent 50 -SharedSecret "<secret>"
Get-DhcpServerv4Failover`]
},
{
  cat: "Windows / AD", titre: "Partage réseau + droits NTFS",
  tags: ["partage", "smb", "ntfs", "droits", "icacls", "dossier"],
  texte: "Bonne pratique : partage = Tout le monde Contrôle total, et la vraie restriction se fait en NTFS (sur le groupe DL).",
  code: [
`New-Item -Path D:\\Partages\\Compta -ItemType Directory
New-SmbShare -Name "Compta" -Path D:\\Partages\\Compta -FullAccess "Tout le monde"
icacls D:\\Partages\\Compta /inheritance:d
icacls D:\\Partages\\Compta /grant "ENTREPRISE\\DL_Compta_RW:(OI)(CI)M"
icacls D:\\Partages\\Compta /remove "Utilisateurs"
Get-SmbShare`]
},
{
  cat: "Windows / AD", titre: "GPO : créer et lier (lecteur réseau, fond d'écran…)",
  tags: ["gpo", "stratégie", "lier", "ou", "lecteur réseau"],
  texte: "Console : gpmc.msc. Lecteur réseau = Config utilisateur → Préférences → Paramètres Windows → Mappages de lecteurs.",
  code: [
`New-GPO -Name "GPO_Compta" | New-GPLink -Target "OU=Compta,DC=entreprise,DC=local"
Get-GPO -All | Select DisplayName
gpupdate /force
gpresult /r`]
},
{
  cat: "Windows / AD", titre: "LAPS (mot de passe admin local unique)",
  tags: ["laps", "admin local", "mot de passe", "sécurité"],
  texte: "Windows LAPS intégré (2023+). Activer par GPO : Configuration ordinateur → Modèles d'administration → Système → LAPS.",
  code: [
`Update-LapsADSchema
Set-LapsADComputerSelfPermission -Identity "OU=Postes,DC=entreprise,DC=local"
Get-LapsADPassword -Identity PC01 -AsPlainText`]
},
{
  cat: "Windows / AD", titre: "Journaux d'événements utiles (Event ID)",
  tags: ["event id", "journal", "4625", "4624", "4740", "sécurité", "logs"],
  texte: "4624 connexion OK · 4625 échec · 4740 compte verrouillé · 4720 compte créé · 4728/4732 ajout à un groupe · 1102 journal effacé (critique !).",
  code: [
`Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625} -MaxEvents 20
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4740} -MaxEvents 10 | Format-List`]
},
{
  cat: "Windows / AD", titre: "WSUS (mises à jour centralisées)",
  tags: ["wsus", "mises à jour", "update", "gpo"],
  texte: "GPO client : Config ordinateur → Modèles d'admin → Composants Windows → Windows Update → « Spécifier l'emplacement… » = http://srv-wsus:8530",
  code: [
`Install-WindowsFeature UpdateServices -IncludeManagementTools
& "C:\\Program Files\\Update Services\\Tools\\wsusutil.exe" postinstall CONTENT_DIR=D:\\WSUS`,
`gpupdate /force
usoclient StartScan`]
},
{
  cat: "Windows / AD", titre: "WDS (déploiement par PXE)",
  tags: ["wds", "pxe", "déploiement", "image", "boot.wim", "install.wim"],
  texte: "Images depuis l'ISO : sources\\boot.wim (démarrage) + sources\\install.wim (installation). Si DHCP sur le même serveur : cocher les options 60.",
  code: [
`Install-WindowsFeature WDS -IncludeManagementTools
wdsutil /initialize-server /reminst:"D:\\RemoteInstall"
Import-WdsBootImage -Path "E:\\sources\\boot.wim"
New-WdsInstallImageGroup -Name "Win10"
Import-WdsInstallImage -Path "E:\\sources\\install.wim" -ImageGroup "Win10"`]
},
{
  cat: "Windows / AD", titre: "Sauvegarde Windows Server + Robocopy",
  tags: ["sauvegarde", "wbadmin", "robocopy", "backup"],
  texte: "Robocopy /MIR = miroir (supprime aussi à la destination : attention !).",
  code: [
`Install-WindowsFeature Windows-Server-Backup
wbadmin start backup -backupTarget:E: -include:D: -quiet
wbadmin get versions`,
`robocopy D:\\Partages \\\\SRV-SAV\\Sauvegardes /MIR /R:2 /W:5 /LOG:C:\\robocopy.log`]
}
);
