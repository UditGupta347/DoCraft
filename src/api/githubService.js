import { Octokit } from "octokit";


export const parseGithubUrl = (url) => {
  try {
    const match = url.match(/github\.com\/([^/]+)\/([^/]+)/);
    if (!match) return null;
    return {
      owner: match[1],
      repo: match[2].replace(/\.git$/, '').replace(/\/$/, '')
    };
  } catch (e) {
    return null;
  }
};


export const fetchGithubRepoContent = async ({ owner, repo, token = null }) => {
  const octokit = new Octokit(token ? { auth: token } : {});
  
  try {

    const { data: repository } = await octokit.rest.repos.get({ owner, repo });
    const defaultBranch = repository.default_branch;


    const { data: treeData } = await octokit.rest.git.getTree({
      owner,
      repo,
      tree_sha: defaultBranch,
      recursive: true
    });

    const rawFilesMap = {};
    const MAX_FILES = 150;
    let fileCount = 0;


    const filesToFetch = treeData.tree.filter(item => {
      if (item.type !== 'blob') return false;
      const path = item.path;
      const isExcluded = /node_modules|dist|build|\.git|vendor|package-lock\.json|yarn\.lock|\.(png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot|pdf|zip|tar|gz|mp4|mov)$/i.test(path);
      return !isExcluded;
    });


    const limitedFiles = filesToFetch.slice(0, MAX_FILES);


    await Promise.all(limitedFiles.map(async (file) => {
      try {
        const rawUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${defaultBranch}/${file.path}`;
        const response = await fetch(rawUrl);
        if (response.ok) {
          const content = await response.text();
          rawFilesMap[file.path] = content;
          fileCount++;
        }
      } catch (e) {
        console.warn(`[GitHub] Failed to fetch raw file: ${file.path}`, e);
      }
    }));


    let combinedContent = `PROJECT FILE SUMMARY:\n- Total Files: ${treeData.tree.length}\n- Fetched Files: ${fileCount}\n\nPROJECT FILE TREE:\n${treeData.tree.map(i => i.path).join('\n')}\n\n`;
    

    Object.entries(rawFilesMap).forEach(([path, content]) => {
      combinedContent += `\n\n--- FILE: ${path} ---\n\n${content}`;
    });

    return {
      content: combinedContent,
      rawFiles: rawFilesMap,
      fileCount: fileCount
    };
  } catch (error) {
    console.error(`[GitHub] Failed to fetch content for ${owner}/${repo}:`, error);
    throw error;
  }
};

export const createGithubPR = async ({ token, repoOwner, repoName, files, prTitle, prBody }) => {
  const octokit = new Octokit({ auth: token });
  const timestamp = Date.now();
  const branchName = `doccraft-docs-${timestamp}`;

  try {
    console.log(`[GitHub] Starting PR flow for ${repoOwner}/${repoName}...`);


    console.log("[GitHub] Fetching repository info...");
    const { data: repo } = await octokit.rest.repos.get({
      owner: repoOwner,
      repo: repoName,
    });
    const defaultBranch = repo.default_branch;
    console.log(`[GitHub] Default branch is ${defaultBranch}`);


    let latestCommitSha = null;
    let isRepoEmpty = false;

    console.log(`[GitHub] Checking if ${defaultBranch} exists...`);
    try {
      const { data: ref } = await octokit.rest.git.getRef({
        owner: repoOwner,
        repo: repoName,
        ref: `heads/${defaultBranch}`,
      });
      latestCommitSha = ref.object.sha;
    } catch (e) {
      if (e.status === 404 || e.message.includes("is empty")) {
        isRepoEmpty = true;
        console.log("[GitHub] Repository is empty or branch does not exist.");
      } else {
        throw e;
      }
    }


    console.log("[GitHub] Preparing file tree...");
    const treeItems = await Promise.all(
      Object.entries(files).map(async ([path, content]) => {
        const { data: blob } = await octokit.rest.git.createBlob({
          owner: repoOwner,
          repo: repoName,
          content,
          encoding: "utf-8",
        });
        return {
          path,
          mode: "100644",
          type: "blob",
          sha: blob.sha,
        };
      })
    );


    console.log("[GitHub] Creating tree...");
    const { data: newTree } = await octokit.rest.git.createTree({
      owner: repoOwner,
      repo: repoName,
      base_tree: latestCommitSha || undefined,
      tree: treeItems,
    });


    console.log("[GitHub] Creating commit...");
    const { data: newCommit } = await octokit.rest.git.createCommit({
      owner: repoOwner,
      repo: repoName,
      message: prTitle,
      tree: newTree.sha,
      parents: latestCommitSha ? [latestCommitSha] : [],
    });

    if (isRepoEmpty) {

      console.log(`[GitHub] Initializing ${defaultBranch} with first commit...`);
      await octokit.rest.git.createRef({
        owner: repoOwner,
        repo: repoName,
        ref: `refs/heads/${defaultBranch}`,
        sha: newCommit.sha,
      });

      return {
        html_url: `https://github.com/${repoOwner}/${repoName}/tree/${defaultBranch}`,
        isInitialCommit: true
      };
    } else {

      console.log(`[GitHub] Creating new branch: ${branchName}...`);
      await octokit.rest.git.createRef({
        owner: repoOwner,
        repo: repoName,
        ref: `refs/heads/${branchName}`,
        sha: latestCommitSha,
      });


      console.log("[GitHub] Updating branch reference...");
      await octokit.rest.git.updateRef({
        owner: repoOwner,
        repo: repoName,
        ref: `heads/${branchName}`,
        sha: newCommit.sha,
      });


      console.log("[GitHub] Opening Pull Request...");
      const { data: pr } = await octokit.rest.pulls.create({
        owner: repoOwner,
        repo: repoName,
        title: prTitle,
        body: prBody,
        head: branchName,
        base: defaultBranch,
      });

      console.log(`[GitHub] PR created successfully: ${pr.html_url}`);
      return pr;
    }
  } catch (error) {
    console.error("[GitHub UI Error Details]:", {
      message: error.message,
      status: error.status,
      documentation_url: error.response?.data?.documentation_url,
      errors: error.response?.data?.errors
    });
    
    let specificMsg = error.message;
    if (error.status === 403) specificMsg = "Permission denied (403). Ensure token has 'repo' scope.";
    if (error.status === 404 && !error.message.includes("not found")) specificMsg = "Repository not found or token lacks 'repo' scope.";
    if (error.status === 401) specificMsg = "Invalid GitHub token.";
    
    if (error.message.includes("Repository is empty")) {
        specificMsg = "Repository is empty. Please check your GitHub token permissions or initialize the repo manually.";
    }

    const enhancedError = new Error(specificMsg);
    enhancedError.status = error.status;
    throw enhancedError;
  }
};
