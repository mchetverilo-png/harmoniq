export interface PublicUser {
  id: string;
  name: string;
  avatarUrl: string | null;
}

export interface Author extends PublicUser {
  articlesCount: number;
}

export interface ArticleCard {
  id: string;
  title: string;
  excerpt: string;
  photoUrl: string;
  /** yyyy-mm-dd */
  publishedOn: string;
  author: PublicUser;
}

export interface Article extends ArticleCard {
  text: string;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}
