export const users = [
{ id: 1, nom: 'Enseignant', login: 'admin',Functiona :'Superviseur' ,password: '1234' },
{ id: 2, nom: 'Etudiant EMSI', login: 'emsi',Functiona :'Normal' , password: '2026' },
];
export function verifierLogin(login, password) {
return users.find(
(u) => u.login === login.trim() && u.password === password
) ?? null;
}