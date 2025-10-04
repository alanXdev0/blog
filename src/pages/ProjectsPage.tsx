import { motion } from "framer-motion";
import { Container } from "@/components/layout/Container";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { Seo } from "@/components/seo/Seo";
import { useProjects } from "@/hooks/useProjects";

export const ProjectsPage = () => {
  const { data: projects = [], isLoading, isError } = useProjects();

  return (
    <div className="min-h-screen transition-colors">
      <Seo
        title="Projects"
        description="Apps and side projects I have built to solve real problems, explore new technologies, and push craft forwards."
        canonical="/projects"
      />
      <Container className="space-y-16 py-16">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl space-y-6 text-center"
        >
          <h1 className="text-4xl font-bold tracking-tight text-neutral-950 transition-colors dark:text-white md:text-6xl">
            Projects
          </h1>
          <p className="text-lg text-neutral-600 transition-colors dark:text-neutral-300">
            Apps and side projects I have built to solve real problems, explore new technologies, and push craft forwards.
          </p>
        </motion.div>

        {isLoading ? (
          <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={`project-skeleton-${index}`}
                className="animate-pulse space-y-4 rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-subtle/40 transition-colors dark:border-neutral-800/80 dark:bg-neutral-900/50"
              >
                <div className="aspect-video rounded-2xl bg-neutral-200/80 dark:bg-neutral-800/70" />
                <div className="h-6 w-3/4 rounded-full bg-neutral-200 dark:bg-neutral-800" />
                <div className="h-4 w-full rounded-full bg-neutral-200/80 dark:bg-neutral-800/70" />
                <div className="h-4 w-2/3 rounded-full bg-neutral-200/70 dark:bg-neutral-800/60" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-3xl border border-dashed border-neutral-300 bg-white/80 p-12 text-center text-neutral-500 transition-colors dark:border-neutral-700 dark:bg-neutral-900/60 dark:text-neutral-400">
            Unable to load projects. Please try again soon.
          </div>
        ) : projects.length > 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="grid gap-8 md:grid-cols-2 xl:grid-cols-3"
          >
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </motion.div>
        ) : (
          <div className="rounded-3xl border border-dashed border-neutral-300 bg-white/80 p-12 text-center text-neutral-500 transition-colors dark:border-neutral-700 dark:bg-neutral-900/60 dark:text-neutral-400">
            No projects yet. Check back soon!
          </div>
        )}
      </Container>
    </div>
  );
};

export default ProjectsPage;
