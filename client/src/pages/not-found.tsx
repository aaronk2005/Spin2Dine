import { ArrowLeft, Utensils } from "lucide-react";
export default function NotFound() {
  return <main className="empty-state" style={{maxWidth:600,margin:"15vh auto",border:0}}><span><Utensils size={35}/></span><h1 style={{fontSize:40}}>A little off the menu.</h1><p>We couldn't find this page. Your next great meal is still out there.</p><a className="primary-button" href="/"><ArrowLeft size={17}/>Back to discovery</a></main>;
}
