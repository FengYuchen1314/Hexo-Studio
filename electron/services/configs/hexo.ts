export default {
  name: "Hexo",
  posts: {
    path: ["source/_posts"],
    depth: [2],
    type: [".md"],
    save_path: "source/_posts/${filename}",
    scaffold: "scaffolds/post.md"
  },
  pages: {
    path: ["source"],
    depth: [2],
    type: [".md"],
    save_path: "source/${filename}",
    scaffold: "scaffolds/page.md"
  },
  configs: {
    path: [""],
    depth: [1],
    type: [".yml", ".yaml", ".json"],
    excludes: ["node_modules", "themes", "source", "public", "scaffolds"]
  },
  drafts: {
    path: ["source/_drafts"],
    depth: [2],
    type: [".md"],
    save_path: "source/_drafts/${filename}"
  }
}
