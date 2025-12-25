import { useState, useEffect, useCallback } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plus, Edit2, Trash2, Video, Youtube, Instagram, Music2, Copy, MoreVertical, Download, Archive } from "lucide-react";
import { listUserProjects, deleteProject, duplicateProject, updateProjectStatus } from "@/services/projectService";
import { supabase } from "@/integrations/supabase/client";
import type { VideoProject } from "@/types";
import { formatDistanceToNow } from "date-fns";

export default function ProjectsPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<VideoProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [filterStatus, setFilterStatus] = useState<"all" | "draft" | "preview_ready" | "completed" | "archived">("all");

  const checkAuth = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setIsAuthenticated(!!user);
    if (user) {
      loadProjects();
    } else {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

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

  async function handleDelete(e: React.MouseEvent, projectId: string) {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this project?")) return;
    
    try {
      await deleteProject(projectId);
      setProjects(projects.filter((p) => p.id !== projectId));
    } catch (error) {
      console.error("Failed to delete project:", error);
      alert("Failed to delete project. Please try again.");
    }
  }

  async function handleDuplicate(e: React.MouseEvent, projectId: string) {
    e.stopPropagation();
    
    try {
      const duplicatedProject = await duplicateProject(projectId);
      setProjects([duplicatedProject, ...projects]);
    } catch (error) {
      console.error("Failed to duplicate project:", error);
      alert("Failed to duplicate project. Please try again.");
    }
  }

  async function handleArchive(e: React.MouseEvent, projectId: string) {
    e.stopPropagation();
    
    try {
      await updateProjectStatus(projectId, "archived");
      await loadProjects();
    } catch (error) {
      console.error("Failed to archive project:", error);
      alert("Failed to archive project. Please try again.");
    }
  }

  const handleEdit = (project: VideoProject) => {
    router.push(`/?project=${project.id}`);
  };

  const handleProjectClick = (project: VideoProject) => {
    if (project.status === "completed" && project.final_video_url) {
      window.open(project.final_video_url, "_blank");
    } else {
      handleEdit(project);
    }
  };

  const handleDownload = (e: React.MouseEvent, project: VideoProject) => {
    e.stopPropagation();
    if (project.final_video_url) {
      window.open(project.final_video_url, "_blank");
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true });
    } catch {
      return "recently";
    }
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case "youtube":
      case "youtube-shorts":
        return <Youtube className="h-4 w-4 text-red-500" />;
      case "instagram":
        return <Instagram className="h-4 w-4 text-pink-500" />;
      case "tiktok":
        return <Music2 className="h-4 w-4 text-black" />;
      default:
        return <Video className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500/20 text-green-400 border-green-500/30";
      case "preview_ready":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "analyzing":
      case "generating":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
      case "draft":
        return "bg-gray-500/20 text-gray-400 border-gray-500/30";
      case "archived":
        return "bg-purple-500/20 text-purple-400 border-purple-500/30";
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30";
    }
  };

  const filteredProjects = projects.filter(p => {
    if (filterStatus === "all") return p.status !== "archived";
    return p.status === filterStatus;
  });

  return (
    <>
      <Head>
        <title>My Projects - Revidify</title>
        <meta name="description" content="Manage your AI-generated video projects" />
      </Head>

      <div className="min-h-screen pb-24" style={{ backgroundImage: "linear-gradient(135deg, #481286 0%, #000000 100%)" }}>
        <header className="border-b border-white/20 bg-white/10 backdrop-blur-md sticky top-0 z-20" style={{ backgroundColor: "#171717" }}>
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-2">
              <Image src="/revidifylogov2.png" alt="Revidify" width={120} height={32} className="h-8 w-auto" />
            </Link>
            <Button
              onClick={() => router.push("/")}
              className="bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Project
            </Button>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <main className="container mx-auto px-4 py-8 pb-24 flex-grow">
            <div className="max-w-6xl mx-auto space-y-8">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent font-['Outfit']">
                    My Projects
                  </h1>
                  <p className="text-gray-300 mt-2">
                    Manage your video transformation projects
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant={filterStatus === "all" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFilterStatus("all")}
                    className={filterStatus === "all" ? "bg-purple-500 hover:bg-purple-600" : ""}
                  >
                    All
                  </Button>
                  <Button
                    variant={filterStatus === "draft" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFilterStatus("draft")}
                    className={filterStatus === "draft" ? "bg-purple-500 hover:bg-purple-600" : ""}
                  >
                    Draft
                  </Button>
                  <Button
                    variant={filterStatus === "preview_ready" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFilterStatus("preview_ready")}
                    className={filterStatus === "preview_ready" ? "bg-purple-500 hover:bg-purple-600" : ""}
                  >
                    Preview
                  </Button>
                  <Button
                    variant={filterStatus === "completed" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFilterStatus("completed")}
                    className={filterStatus === "completed" ? "bg-purple-500 hover:bg-purple-600" : ""}
                  >
                    Completed
                  </Button>
                  <Button
                    variant={filterStatus === "archived" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFilterStatus("archived")}
                    className={filterStatus === "archived" ? "bg-purple-500 hover:bg-purple-600" : ""}
                  >
                    Archived
                  </Button>
                </div>
              </div>

              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500" />
                </div>
              ) : filteredProjects.length === 0 ? (
                <Card className="p-12 text-center bg-white/5 backdrop-blur-sm border-white/10">
                  <div className="space-y-4">
                    <Video className="w-16 h-16 mx-auto text-purple-400" />
                    <h3 className="text-xl font-semibold text-white">
                      {isAuthenticated ? "No projects yet" : "Sign in to view your projects"}
                    </h3>
                    <p className="text-gray-400">
                      {isAuthenticated 
                        ? "Start by creating your first video transformation project"
                        : "Create an account or sign in to save and manage your video projects"
                      }
                    </p>
                    <Button
                      onClick={() => router.push("/")}
                      className="bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600"
                    >
                      {isAuthenticated ? "Create Project" : "Go to Home"}
                    </Button>
                  </div>
                </Card>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {filteredProjects.map((project) => (
                    <Card
                      key={project.id}
                      className="overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer group bg-white/5 backdrop-blur-sm border-white/10 hover:border-purple-500/50"
                      onClick={() => handleProjectClick(project)}
                    >
                      <div className="aspect-video bg-gradient-to-br from-purple-900/20 to-cyan-900/20 relative overflow-hidden">
                        {project.video_thumbnail ? (
                          <Image
                            src={project.video_thumbnail}
                            alt="Project thumbnail"
                            fill
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full bg-gradient-to-br from-purple-500/10 to-cyan-500/10">
                            <Video className="w-12 h-12 text-purple-300" />
                          </div>
                        )}
                        <div className="absolute top-2 right-2">
                          <Badge className={`capitalize shadow-sm backdrop-blur-sm ${getStatusColor(project.status)}`}>
                            {project.status.replace("_", " ")}
                          </Badge>
                        </div>
                        <div className="absolute top-2 left-2 bg-black/50 backdrop-blur-sm rounded-full p-1.5 shadow-sm">
                          {getPlatformIcon(project.platform)}
                        </div>
                      </div>
                      <CardContent className="p-4 space-y-3">
                        <div>
                          <h3 className="font-semibold text-lg line-clamp-1 group-hover:text-purple-400 transition-colors text-white">
                            {project.video_title || "Untitled Project"}
                          </h3>
                          <p className="text-sm text-gray-400 flex items-center gap-1">
                            {formatDate(project.created_at)}
                          </p>
                        </div>
                        
                        <div className="flex gap-2 pt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEdit(project);
                            }}
                            className="flex-1 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border-purple-500/30"
                          >
                            <Edit2 className="w-4 h-4 mr-1" />
                            Edit
                          </Button>
                          
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => e.stopPropagation()}
                                className="text-gray-400 hover:text-white hover:bg-white/10"
                              >
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="bg-gray-900 border-white/10">
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDuplicate(e as any, project.id);
                                }}
                                className="text-cyan-400 hover:text-cyan-300 cursor-pointer"
                              >
                                <Copy className="w-4 h-4 mr-2" />
                                Duplicate
                              </DropdownMenuItem>
                              {project.final_video_url && (
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDownload(e as any, project);
                                  }}
                                  className="text-green-400 hover:text-green-300 cursor-pointer"
                                >
                                  <Download className="w-4 h-4 mr-2" />
                                  Download
                                </DropdownMenuItem>
                              )}
                              {project.status !== "archived" && (
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleArchive(e as any, project.id);
                                  }}
                                  className="text-purple-400 hover:text-purple-300 cursor-pointer"
                                >
                                  <Archive className="w-4 h-4 mr-2" />
                                  Archive
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDelete(e as any, project.id);
                                }}
                                className="text-red-400 hover:text-red-300 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </main>

          <footer className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-sm border-t border-gray-200 py-4 z-10" style={{ backgroundColor: "#171717", opacity: "1" }}>
            <div className="container mx-auto px-4 text-center text-sm text-gray-400">
              © {new Date().getFullYear()} Revidify. Transform videos with AI.
            </div>
          </footer>
        </div>
      </div>
    </>
  );
}