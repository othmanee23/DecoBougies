import {existsSync,writeFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
const destination=new URL('../.env',import.meta.url)
if(existsSync(destination)){
 console.log('Un fichier .env existe déjà. Aucun paramètre n’a été modifié.')
 console.log('Pour le mode démonstration, vérifiez les valeurs indiquées dans le README.')
 process.exit(0)
}
writeFileSync(destination,[
 'PAYLOAD_SECRET='+randomBytes(32).toString('hex'),
 'DB_DRIVER=sqlite',
 'DATABASE_URL=file:./deco-demo.db',
 'SITE_URL=http://localhost:3000',
 'SITE_INDEXABLE=false',
 'ENABLE_ORDERS=true',
 'ENABLE_LEADS=true',
 'LEGAL_READY=false',
 'ALLOW_LOCAL_SQLITE=true',
 'DEMO_MODE=true',
 '',
].join('\n'),{mode:0o600,flag:'wx'})
console.log('Configuration locale créée dans .env. Ne pas utiliser cette configuration en production.')
