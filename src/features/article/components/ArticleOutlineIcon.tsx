import { ArticleActionIcon, type ArticleActionIconName } from "./ArticleActionIcon";

export function ArticleOutlineIcon({name, className}: {name: ArticleActionIconName; className?: string}) {
  return <ArticleActionIcon name={name} className={className}/>;
}
