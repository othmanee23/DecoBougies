import Link from 'next/link'
import {ShopShell} from '@/components/ShopShell'
import {publishedArticles} from '@/lib/articles'
import {live} from '@/lib/site'

export const dynamic='force-dynamic'
export async function generateMetadata(){const articles=await publishedArticles();return {title:'Journal | Déco Bougies',description:'Notes et inspirations autour des objets de lumière et des projets de Déco Bougies.',robots:{index:live&&articles.length>0,follow:live}}}
export default async function Journal(){const articles=await publishedArticles();return <ShopShell><div className="shop-eyebrow">Déco Bougies / Journal</div><h1>Le journal<br/><em>de la maison.</em></h1><p>Notes et inspirations autour des objets de lumière et des projets de la maison.</p>{articles.length===0?<p className="shop-notice" role="status">Aucun article n’est publié pour le moment.</p>:<div className="shop-grid">{articles.map(article=><article className="shop-card" key={article.id}><div className="shop-eyebrow">{article.publishedAt?new Intl.DateTimeFormat('fr-MA',{dateStyle:'long'}).format(new Date(article.publishedAt)):''}</div><h2><Link href={'/journal/'+article.slug}>{article.title}</Link></h2><p>{article.excerpt}</p><Link className="shop-link" href={'/journal/'+article.slug}>Lire l’article ↗</Link></article>)}</div>}</ShopShell>}
