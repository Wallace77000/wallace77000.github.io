FICHES.push(
{
  cat: "Cybersécurité", titre: "Isoler un poste compromis (confinement)",
  tags: ["incident", "confinement", "ransomware", "isolation"],
  texte: "Ordre ransomware : 🔥 Éteindre (cellule de crise → isoler) · 🔍 Comprendre (évaluer → ANSSI/CNIL → forensique) · 🔧 Reconstruire (restaurer → documenter → renforcer).",
  code: [
`Disable-NetAdapter -Name "Ethernet" -Confirm:$false
Disable-ADAccount <login_compromis>
Get-NetTCPConnection -State Established
Get-FileHash <fichier> -Algorithm SHA256`]
},
{
  cat: "Cybersécurité", titre: "Bloquer un serveur C&C",
  tags: ["c&c", "pare-feu", "dns", "blocage"],
  texte: "Blocage multi-niveaux : pare-feu sortant + DNS trou noir (+ proxy).",
  code: [
`New-NetFirewallRule -DisplayName "Block C2" -Direction Outbound -RemoteAddress <IP> -Action Block
Add-DnsServerPrimaryZone -Name "<domaine_malveillant>" -ZoneFile "<domaine_malveillant>.dns"`]
},
{
  cat: "Cybersécurité", titre: "Délais légaux et criticité",
  tags: ["rgpd", "nis2", "cnil", "anssi", "72h", "délais", "criticité"],
  texte: "RGPD : violation de données → CNIL sous 72 h (amende jusqu'à 4 % du CA / 20 M€).\nNIS2 : alerte 24 h → notification 72 h → rapport final 1 mois.\nCriticité : regarder le VERBE (lire = C · modifier = I · bloquer = D). Critique = atteinte aux comptes/cœur du SI ou effacement des traces.",
  code: []
},
{
  cat: "Cybersécurité", titre: "Wazuh : installer un agent",
  tags: ["wazuh", "agent", "siem", "hids", "fim"],
  texte: "Le plus simple : depuis le tableau de bord Wazuh → Agents → Deploy new agent, il génère la commande. Port 1514 (données) et 1515 (enrôlement).",
  code: [
`Invoke-WebRequest -Uri https://packages.wazuh.com/4.x/windows/wazuh-agent-4.9.0-1.msi -OutFile $env:TEMP\\wazuh-agent.msi
msiexec.exe /i $env:TEMP\\wazuh-agent.msi /q WAZUH_MANAGER='<IP_serveur_wazuh>'
NET START WazuhSvc`,
`sudo WAZUH_MANAGER='<IP_serveur_wazuh>' apt install wazuh-agent
sudo systemctl enable --now wazuh-agent`]
},
{
  cat: "Cybersécurité", titre: "Snort : tester une règle",
  tags: ["snort", "ids", "règle", "alerte"],
  texte: "Structure d'une règle : action proto src port -> dst port (options). sid ≥ 1000000 pour les règles perso.",
  code: [
`alert icmp any any -> $HOME_NET any (msg:"Ping detecte"; sid:1000001; rev:1;)`,
`snort -T -c /etc/snort/snort.conf
snort -A console -q -c /etc/snort/snort.conf -i eth0`]
},
{
  cat: "Cybersécurité", titre: "Nmap (scan réseau)",
  tags: ["nmap", "scan", "ports", "inventaire", "pentest"],
  texte: "Uniquement sur ton labo ou avec autorisation écrite.",
  code: [
`nmap -sn 192.168.10.0/24
nmap -sV -p- 192.168.10.5
nmap -O 192.168.10.5
nmap -sV --script vuln 192.168.10.5`]
},
{
  cat: "Cybersécurité", titre: "WireGuard (VPN)",
  tags: ["wireguard", "vpn", "wg0", "tunnel"],
  texte: "Chaque pair a une clé privée et publique. On échange les clés PUBLIQUES. Port UDP 51820.",
  code: [
`sudo apt install wireguard
wg genkey | tee private.key | wg pubkey > public.key
sudo nano /etc/wireguard/wg0.conf`,
`[Interface]
Address = 10.0.20.1/24
ListenPort = 51820
PrivateKey = <cle_privee_serveur>

[Peer]
PublicKey = <cle_publique_client>
AllowedIPs = 10.0.20.2/32`,
`sudo wg-quick up wg0
sudo systemctl enable wg-quick@wg0
sudo wg show`]
},
{
  cat: "Cybersécurité", titre: "Certificats : OpenSSL",
  tags: ["certificat", "openssl", "tls", "ssl", "pki", "csr"],
  texte: "Clé privée → demande (CSR) → certificat signé. Autosigné = OK pour un labo.",
  code: [
`openssl genrsa -out serveur.key 2048
openssl req -new -key serveur.key -out serveur.csr
openssl x509 -req -days 365 -in serveur.csr -signkey serveur.key -out serveur.crt
openssl x509 -in serveur.crt -text -noout`]
},
{
  cat: "Cybersécurité", titre: "Hash et intégrité (preuves)",
  tags: ["hash", "sha256", "intégrité", "preuve", "forensique"],
  texte: "Preuve recevable = horodatage + chaîne de custody + hash avant/après (anti-altération).",
  code: [
`Get-FileHash C:\\preuve.evtx -Algorithm SHA256
wevtutil epl Security C:\\preuve.evtx
w32tm /query /status`,
`sha256sum preuve.log`]
}
);
