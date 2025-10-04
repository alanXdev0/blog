import { motion } from "framer-motion";
import { Seo } from "@/components/seo/Seo";

export const AboutPage = () => (
  <div className="min-h-screen transition-colors">
    <Seo title="About Alan Anaya" canonical="/about" />
    <section className="mx-auto max-w-4xl px-6 py-16 text-neutral-900 transition-colors dark:text-neutral-100">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="mb-8 text-5xl font-bold text-neutral-950 transition-colors dark:text-white md:text-6xl">
          About Me
        </h1>

        <div className="space-y-8 leading-relaxed text-neutral-700 transition-colors dark:text-neutral-300">
          <div className="mb-12 text-center md:text-left">
            <img
              src="/profile.jpg"
              alt="Alan Anaya"
              className="mx-auto mb-8 h-48 w-48 rounded-full border-4 border-blue-100 object-cover transition-colors dark:border-neutral-800 md:mx-0"
              loading="lazy"
            />
          </div>

          <p className="text-xl">
            Hi! I&apos;m <strong>Alan Anaya</strong>, a senior iOS developer, tech geek, and unapologetic coffee addict.
            I&apos;m passionate about mobile development and about building apps that not only work but also feel great to use.
          </p>

          <div className="space-y-4">
            <h2 className="text-3xl font-bold text-neutral-950 transition-colors dark:text-white">What I Do</h2>
            <p>
              I specialize in <strong>iOS and mobile app development</strong>, working with technologies like <strong>Swift, Flutter, and React Native</strong>.
              I&apos;m especially invested in the Apple ecosystem - MacBook, iPhone, iPad, and Apple Watch - and I enjoy exploring how everything connects to deliver seamless user experiences.
              At the same time, I keep an eye on the Android world, particularly Samsung and Pixel, to learn from both sides.
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="text-3xl font-bold text-neutral-950 transition-colors dark:text-white">Beyond Code</h2>
            <p>
              This blog is my safe space: part technical notes, part personal reflections, and sometimes off-topic posts about music, football, or whatever idea I need to get out of my head.
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="text-3xl font-bold text-neutral-950 transition-colors dark:text-white">Let&apos;s Connect</h2>
            <p>
              Want to see more of my work and projects?
              <br />
              <span className="font-semibold">{'->'}</span> Check out my
              {" "}
              <strong>
                <a
                  href="https://alananaya.dev"
                  className="text-purple-600 transition-colors hover:text-purple-700 dark:text-accent-soft dark:hover:text-accent"
                >
                  Portfolio
                </a>
              </strong>
            </p>
          </div>
        </div>
      </motion.div>
    </section>
  </div>
);

export default AboutPage;



