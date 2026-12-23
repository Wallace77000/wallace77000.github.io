FICHES.push(
{
  cat: "Cisco", titre: "Configuration de base d'un switch / routeur",
  tags: ["hostname", "mot de passe", "enable secret", "banner", "sauvegarde"],
  texte: "Toujours finir par copy run start, sinon tout est perdu au redémarrage.",
  code: [
`enable
conf t
hostname SW1
enable secret <mdp_enable>
service password-encryption
no ip domain-lookup
banner motd #Acces reserve#
line console 0
 password <mdp_console>
 login
line vty 0 15
 password <mdp_vty>
 login
end
copy running-config startup-config`]
},
{
  cat: "Cisco", titre: "SSH sur un équipement Cisco",
  tags: ["ssh", "vty", "crypto", "rsa", "telnet"],
  texte: "Prérequis : hostname + domaine + clé RSA + utilisateur local. Puis vty en SSH seulement.",
  code: [
`conf t
ip domain-name <domaine.local>
crypto key generate rsa general-keys modulus 1024
username admin privilege 15 secret <mdp>
ip ssh version 2
line vty 0 15
 login local
 transport input ssh
end
show ip ssh`]
},
{
  cat: "Cisco", titre: "VLAN + port accès + port trunk",
  tags: ["vlan", "trunk", "access", "switch"],
  texte: "Accès = 1 seul VLAN (poste). Trunk = plusieurs VLAN (vers un switch ou un routeur).",
  code: [
`conf t
vlan 10
 name ADMIN
vlan 20
 name COMPTA
interface range fa0/1 - 10
 switchport mode access
 switchport access vlan 10
interface gi0/1
 switchport mode trunk
 switchport trunk allowed vlan 10,20
end
show vlan brief
show interfaces trunk`]
},
{
  cat: "Cisco", titre: "Routage inter-VLAN « router-on-a-stick »",
  tags: ["inter-vlan", "sous-interface", "dot1q", "routeur", "encapsulation"],
  texte: "1 sous-interface par VLAN sur le routeur. Le port du switch en face doit être en trunk. L'IP de la sous-interface = passerelle des postes du VLAN.",
  code: [
`conf t
interface gi0/0
 no shutdown
interface gi0/0.10
 encapsulation dot1Q 10
 ip address 192.168.10.254 255.255.255.0
interface gi0/0.20
 encapsulation dot1Q 20
 ip address 192.168.20.254 255.255.255.0
end
show ip interface brief`]
},
{
  cat: "Cisco", titre: "Routage inter-VLAN sur switch de niveau 3 (SVI)",
  tags: ["svi", "couche 3", "ip routing", "inter-vlan", "3560"],
  texte: "Sans ip routing, le switch L3 ne route pas. Les interfaces vlan = passerelles.",
  code: [
`conf t
ip routing
interface vlan 10
 ip address 192.168.10.254 255.255.255.0
 no shutdown
interface vlan 20
 ip address 192.168.20.254 255.255.255.0
 no shutdown
end
show ip route`]
},
{
  cat: "Cisco", titre: "Route statique et route par défaut",
  tags: ["route", "statique", "défaut", "ip route", "routage"],
  texte: "ip route <réseau> <masque> <IP du prochain saut>. Route par défaut = 0.0.0.0 0.0.0.0. Code S dans la table.",
  code: [
`conf t
ip route 192.168.30.0 255.255.255.0 10.0.0.2
ip route 0.0.0.0 0.0.0.0 10.0.0.1
end
show ip route`]
},
{
  cat: "Cisco", titre: "OSPF (routage dynamique)",
  tags: ["ospf", "dynamique", "area", "wildcard"],
  texte: "network <réseau> <masque INVERSÉ (wildcard)> area 0. /24 → 0.0.0.255. Code O dans la table.",
  code: [
`conf t
router ospf 1
 router-id 1.1.1.1
 network 192.168.10.0 0.0.0.255 area 0
 network 10.0.0.0 0.0.0.3 area 0
end
show ip ospf neighbor
show ip route ospf`]
},
{
  cat: "Cisco", titre: "RIP v2",
  tags: ["rip", "dynamique", "routage"],
  texte: "On annonce les réseaux directement connectés (classful). Code R dans la table.",
  code: [
`conf t
router rip
 version 2
 no auto-summary
 network 192.168.10.0
 network 10.0.0.0
end
show ip protocols`]
},
{
  cat: "Cisco", titre: "Serveur DHCP sur routeur Cisco + relais",
  tags: ["dhcp", "pool", "excluded", "helper-address", "relais"],
  texte: "Exclure d'abord les IP fixes (passerelle, serveurs). ip helper-address = relais DHCP quand le serveur est dans un autre réseau.",
  code: [
`conf t
ip dhcp excluded-address 192.168.10.1 192.168.10.10
ip dhcp pool VLAN10
 network 192.168.10.0 255.255.255.0
 default-router 192.168.10.254
 dns-server 192.168.10.1
end
show ip dhcp binding`,
`interface gi0/0.20
 ip helper-address 192.168.10.1`]
},
{
  cat: "Cisco", titre: "ACL standard et étendue",
  tags: ["acl", "access-list", "filtrage", "pare-feu"],
  texte: "Standard (1-99) = filtre la SOURCE → placer près de la destination. Étendue (100-199) = source+destination+port → placer près de la source. Un deny any implicite termine chaque ACL.",
  code: [
`conf t
access-list 10 deny 192.168.20.0 0.0.0.255
access-list 10 permit any
interface gi0/1
 ip access-group 10 out`,
`ip access-list extended WEB-ONLY
 permit tcp 192.168.20.0 0.0.0.255 host 192.168.10.5 eq 80
 deny ip 192.168.20.0 0.0.0.255 host 192.168.10.5
 permit ip any any
interface gi0/0.20
 ip access-group WEB-ONLY in
end
show access-lists`]
},
{
  cat: "Cisco", titre: "Port-security",
  tags: ["port-security", "mac", "sécurité", "err-disabled"],
  texte: "Limite le nombre d'adresses MAC sur un port. Port en err-disabled → shutdown puis no shutdown.",
  code: [
`conf t
interface fa0/1
 switchport mode access
 switchport port-security
 switchport port-security maximum 1
 switchport port-security mac-address sticky
 switchport port-security violation shutdown
end
show port-security interface fa0/1`]
},
{
  cat: "Cisco", titre: "Commandes de vérification (dépannage Cisco)",
  tags: ["show", "dépannage", "panne", "interface"],
  texte: "administratively down = shutdown oublié. down/down = câble ou équipement en face.",
  code: [
`show running-config
show ip interface brief
show interfaces status
show vlan brief
show interfaces trunk
show ip route
show mac address-table
show cdp neighbors`]
}
);
