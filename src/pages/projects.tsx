import { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Play, Edit, Trash2, Search, Filter, Youtube, Instagram, Music2, ArrowLeft, Clock, Video } from "lucide-react";
import { listUserProjects, deleteProject } from "@/services/projectService";
import type { VideoProject } from "@/types";
import { formatDistanceToNow } from "date-fns";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<VideoProject[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<VideoProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [platformFilter, setPlatformFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"date" | "status">("date");

  useEffect(() => {
    loadProjects();
  }, []);

  useEffect(() => {
    filterAndSortProjects();
  }, [projects, searchQuery, statusFilter, platformFilter, sortBy]);

  async function loadProjects() {
    try {
      const data = await listUserProjects();
      setProjects(data);
    } catch (error) {
      console.error("Failed to load projects:", error);
    } finally {
      setLoading(false);
    }
  }

  function filterAndSortProjects() {
    let filtered = [...projects];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (p) =>
          p.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.generated_script?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.video_title?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((p) => p.status === statusFilter);
    }

    // Platform filter
    if (platformFilter !== "all") {
      filtered = filtered.filter((p) => p.platform === platformFilter);
    }

    // Sort
    if (sortBy === "date") {
      filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    } else if (sortBy === "status") {
      const statusOrder = ["generating", "analyzed", "analyzing", "draft", "completed", "failed"];
      filtered.sort((a, b) => statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status));
    }

    setFilteredProjects(filtered);
  }

  async function handleDelete(projectId: string) {
    try {
      await deleteProject(projectId);
      setProjects(projects.filter((p) => p.id !== projectId));
    } catch (error) {
      console.error("Failed to delete project:", error);
    }
  }

  const getStatusBadge = (status: VideoProject["status"]) => {
    const variants: Record<VideoProject["status"], { variant: "default" | "secondary" | "destructive" | "outline", color: string }> = {
      draft: { variant: "secondary", color: "bg-gray-500/20 text-gray-300 border-gray-500/30" },
      analyzing: { variant: "default", color: "bg-blue-500/20 text-blue-300 border-blue-500/30" },
      analyzed: { variant: "default", color: "bg-green-500/20 text-green-300 border-green-500/30" },
      editing: { variant: "secondary", color: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30" },
      generating: { variant: "default", color: "bg-purple-500/20 text-purple-300 border-purple-500/30" },
      completed: { variant: "default", color: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" },
      failed: { variant: "destructive", color: "bg-red-500/20 text-red-300 border-red-500/30" },
      error: { variant: "destructive", color: "bg-red-500/20 text-red-300 border-red-500/30" },
    };

    const config = variants[status];
    return (
      <Badge className={`${config.color} backdrop-blur-sm border font-mono`}>
        {status}
      </Badge>
    );
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case "youtube":
        return <Youtube className="h-5 w-5 text-red-400" />;
      case "instagram":
        return <Instagram className="h-5 w-5 text-pink-400" />;
      case "tiktok":
        return <Music2 className="h-5 w-5 text-cyan-400" />;
      default:
        return <Video className="h-5 w-5 text-gray-400" />;
    }
  };

  return (
    <>
      <Head>
        <title>My Projects - ClipPost</title>
        <meta name="description" content="Manage your AI-generated video projects" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-black to-cyan-900">
        {/* Header */}
        <header className="border-b border-white/10 backdrop-blur-md bg-black/20">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 text-white hover:opacity-80 transition-opacity">
              <ArrowLeft className="h-5 w-5" />
              <span className="font-bold text-xl bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent font-['Outfit']">
                ClipPost
              </span>
            </Link>
            <div className="flex gap-2">
              <Link href="/profile">
                <Button variant="ghost" className="text-white hover:bg-white/10">
                  Profile
                </Button>
              </Link>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-12">
          {/* Page Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent font-['Outfit']">
              My Projects
            </h1>
            <p className="text-gray-300 text-lg max-w-2xl mx-auto">
              Manage and track all your AI-generated video projects
            </p>
          </div>

          {/* Filters & Search */}
          <Card className="mb-8 backdrop-blur-md bg-black/40 border-white/10">
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search projects..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-gray-500"
                  />
                </div>

                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="bg-white/5 border-white/10 text-white">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-900 border-white/10">
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="analyzing">Analyzing</SelectItem>
                    <SelectItem value="analyzed">Analyzed</SelectItem>
                    <SelectItem value="generating">Generating</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={platformFilter} onValueChange={setPlatformFilter}>
                  <SelectTrigger className="bg-white/5 border-white/10 text-white">
                    <SelectValue placeholder="Platform" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-900 border-white/10">
                    <SelectItem value="all">All Platforms</SelectItem>
                    <SelectItem value="youtube">YouTube</SelectItem>
                    <SelectItem value="instagram">Instagram</SelectItem>
                    <SelectItem value="tiktok">TikTok</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={sortBy} onValueChange={(v) => setSortBy(v as "date" | "status")}>
                  <SelectTrigger className="bg-white/5 border-white/10 text-white">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-900 border-white/10">
                    <SelectItem value="date">Date (Newest)</SelectItem>
                    <SelectItem value="status">Status</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Projects Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="backdrop-blur-md bg-black/40 border-white/10">
                  <CardHeader>
                    <Skeleton className="h-6 w-3/4 bg-white/10" />
                    <Skeleton className="h-4 w-1/2 bg-white/10" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-20 w-full bg-white/10" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredProjects.length === 0 ? (
            <Card className="backdrop-blur-md bg-black/40 border-white/10">
              <CardContent className="py-16 text-center">
                <Video className="h-16 w-16 mx-auto mb-4 text-gray-500" />
                <h3 className="text-xl font-semibold mb-2 text-white">No projects found</h3>
                <p className="text-gray-400 mb-6">
                  {searchQuery || statusFilter !== "all" || platformFilter !== "all"
                    ? "Try adjusting your filters"
                    : "Create your first AI video project"}
                </p>
                <Link href="/">
                  <Button className="bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600">
                    Create Project
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((project) => (
                <Card key={project.id} className="backdrop-blur-md bg-black/40 border-white/10 hover:border-purple-500/30 transition-all group">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        {getPlatformIcon(project.platform)}
                        <CardTitle className="text-white truncate text-lg">
                          {project.video_title || "Untitled Project"}
                        </CardTitle>
                      </div>
                      {getStatusBadge(project.status)}
                    </div>
                    <CardDescription className="flex items-center gap-1 text-gray-400 font-mono text-xs">
                      <Clock className="h-3 w-3" />
                      {formatDistanceToNow(new Date(project.created_at), { addSuffix: true })}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* Script Preview */}
                    {project.generated_script && (
                      <p className="text-sm text-gray-300 line-clamp-3 italic">
                        "{project.generated_script}"
                      </p>
                    )}

                    {/* Progress Bar */}
                    {project.status === "generating" && project.progress !== undefined && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs text-gray-400 font-mono">
                          <span>Progress</span>
                          <span>{project.progress}%</span>
                        </div>
                        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-purple-500 to-cyan-500 transition-all duration-300"
                            style={{ width: `${project.progress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-2 pt-2">
                      {project.status === "completed" && project.output_url && (
                        <Button
                          size="sm"
                          className="flex-1 bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600"
                          onClick={() => window.open(project.output_url, "_blank")}
                        >
                          <Play className="h-4 w-4 mr-1" />
                          Watch
                        </Button>
                      )}
                      {(project.status === "draft" || project.status === "analyzed") && (
                        <Link href={`/?project=${project.id}`} className="flex-1">
                          <Button size="sm" variant="outline" className="w-full border-white/20 text-white hover:bg-white/10">
                            <Edit className="h-4 w-4 mr-1" />
                            Continue
                          </Button>
                        </Link>
                      )}
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="sm" variant="ghost" className="text-red-400 hover:bg-red-500/10 hover:text-red-300">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="bg-gray-900 border-white/10">
                          <AlertDialogHeader>
                            <AlertDialogTitle className="text-white">Delete Project</AlertDialogTitle>
                            <AlertDialogDescription className="text-gray-400">
                              Are you sure? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel className="bg-white/5 border-white/10 text-white hover:bg-white/10">
                              Cancel
                            </AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(project.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Stats Summary */}
          {!loading && projects.length > 0 && (
            <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="backdrop-blur-md bg-black/40 border-white/10">
                <CardContent className="pt-6 text-center">
                  <div className="text-3xl font-bold text-purple-400 mb-1">{projects.length}</div>
                  <div className="text-sm text-gray-400 font-mono">Total Projects</div>
                </CardContent>
              </Card>
              <Card className="backdrop-blur-md bg-black/40 border-white/10">
                <CardContent className="pt-6 text-center">
                  <div className="text-3xl font-bold text-green-400 mb-1">
                    {projects.filter((p) => p.status === "completed").length}
                  </div>
                  <div className="text-sm text-gray-400 font-mono">Completed</div>
                </CardContent>
              </Card>
              <Card className="backdrop-blur-md bg-black/40 border-white/10">
                <CardContent className="pt-6 text-center">
                  <div className="text-3xl font-bold text-yellow-400 mb-1">
                    {projects.filter((p) => p.status === "generating" || p.status === "analyzing").length}
                  </div>
                  <div className="text-sm text-gray-400 font-mono">In Progress</div>
                </CardContent>
              </Card>
              <Card className="backdrop-blur-md bg-black/40 border-white/10">
                <CardContent className="pt-6 text-center">
                  <div className="text-3xl font-bold text-red-400 mb-1">
                    {projects.filter((p) => p.status === "failed").length}
                  </div>
                  <div className="text-sm text-gray-400 font-mono">Failed</div>
                </CardContent>
              </Card>
            </div>
          )}
        </main>
      </div>
    </>
  );
}