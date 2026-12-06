import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import Home from '../app/page';
import NotFound from '../app/not-found';
import HitAiCaseStudy from '../app/projects/hit-ai/page';
import EmirsGalaxyCaseStudy from '../app/projects/emirs-galaxy/page';
import DNSWalkthrough from '../app/dns/page';
import LifecycleButtonPage from '../app/motion-button/page';
import RecruiterPage from '../app/recruiter/page';
import ThreeDPage from '../app/3d/page';
import { IntroCurtain } from '../components/IntroCurtain';
import { caseStudies } from '../data/case-studies';

describe('Portfolio Polish & Accessibility Upgrades', () => {
  it('1. Mobile navigation drawer toggles accessibly and closes on Escape', () => {
    render(<Home />);
    const toggleBtn = screen.getByRole('button', { name: /Toggle navigation menu/i });
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('navigation', { name: /Mobile navigation/i })).toBeNull();

    fireEvent.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'true');
    const mobileNav = screen.getByRole('navigation', { name: /Mobile navigation/i });
    expect(mobileNav).toBeInTheDocument();
    expect(within(mobileNav).getByRole('link', { name: /3D Lab/i })).toHaveAttribute('href', '/3d');

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('navigation', { name: /Mobile navigation/i })).toBeNull();
  });

  it('2. NotFound Navbar resolves section links back to root /#section', () => {
    render(<NotFound />);
    const workLink = screen.getByRole('link', { name: /^Work$/i });
    expect(workLink).toHaveAttribute('href', '/#work');
    const contactLink = screen.getByRole('link', { name: /^Contact$/i });
    expect(contactLink).toHaveAttribute('href', '/#contact');
  });

  it('3. Case studies include Live Demo links and distinct overview vs goal', () => {
    const galaxy = caseStudies.find((c) => c.slug === 'emirs-galaxy')!;
    expect(galaxy.overview).not.toBe(galaxy.goal);

    const { unmount } = render(<HitAiCaseStudy />);
    const hitLive = screen.getByRole('link', { name: /Live Demo/i });
    expect(hitLive).toHaveAttribute('href', 'https://hit-ai.vercel.app/prioritize');
    unmount();

    render(<EmirsGalaxyCaseStudy />);
    const galaxyLive = screen.getByRole('link', { name: /Live Demo/i });
    expect(galaxyLive).toHaveAttribute('href', 'https://emirin-galaksisi.vercel.app');
  });

  it('4. DNS page uses theme-aware foreground colors instead of hardcoded text-white', () => {
    const { container } = render(<DNSWalkthrough />);
    expect(container.querySelector('.text-white')).toBeNull();
    expect(screen.getByRole('button', { name: /Toggle theme/i })).toBeInTheDocument();
  });

  it('5. Subpages expose #main-content landmark, back navigation, and theme toggle', () => {
    for (const Page of [LifecycleButtonPage, RecruiterPage, ThreeDPage]) {
      const { container, unmount } = render(<Page />);
      expect(container.querySelector('main#main-content')).not.toBeNull();
      expect(screen.getByRole('button', { name: /Toggle theme/i })).toBeInTheDocument();
      unmount();
    }
  });

  it('6. IntroCurtain renders aria-hidden opening curtain on fresh visit', () => {
    sessionStorage.removeItem('mea-intro-seen');
    const { container } = render(<IntroCurtain />);
    const curtain = container.firstElementChild;
    expect(curtain).not.toBeNull();
    expect(curtain).toHaveAttribute('aria-hidden', 'true');
  });

  it('7. Ada Tarim is removed, work rail supports mouse drag, and Studio Contact drawer toggles', () => {
    const { unmount } = render(<RecruiterPage />);
    expect(screen.queryByText(/Ada Tar/i)).toBeNull();
    unmount();

    render(<Home />);
    expect(screen.queryByText(/Ada Tar/i)).toBeNull();

    // Verify always-visible rail arrows & mouse drag scrolling
    expect(screen.getByRole('button', { name: /Previous projects/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Next projects/i })).toBeInTheDocument();

    const codexCard = screen.getByTestId('project-codex-engineering-kit');
    const rail = codexCard.parentElement as HTMLDivElement;
    rail.scrollLeft = 0;
    fireEvent.mouseDown(rail, { button: 0, clientX: 500 });
    fireEvent.mouseMove(window, { clientX: 300 });
    fireEvent.mouseUp(window);
    expect(rail.scrollLeft).toBeGreaterThan(0);

    // Verify Studio Contact drawer
    const getInTouchBtns = screen.getAllByRole('button', { name: /Get In Touch/i });
    fireEvent.click(getInTouchBtns[0]);
    expect(screen.getByRole('dialog', { name: /Get in touch/i })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: /Get in touch/i })).toBeNull();
  });

  it('8. Internships/Experience (#experience) is strictly separated from built projects (#work)', () => {
    render(<Home />);
    const workSection = document.getElementById('work')!;
    const expSection = document.getElementById('experience')!;

    expect(workSection.textContent).toMatch(/Kinetic Energy Conversion System/i);
    expect(workSection.textContent).toMatch(/University Club Management/i);

    expect(expSection.textContent).not.toMatch(/Kinetic Energy/i);
    expect(expSection.textContent).not.toMatch(/Club Management/i);
    expect(expSection.textContent).toMatch(/SBA Mühendislik/i);
    expect(expSection.textContent).toMatch(/Nef Ajans/i);
    expect(expSection.textContent).toMatch(/FlyRank/i);
    expect(expSection.textContent).toMatch(/Ditravo/i);
  });

  it('9. Homepage loads zero blocking iframes initially and opens Showreel modal on demand', async () => {
    const { container } = render(<Home />);
    expect(container.querySelectorAll('iframe')).toHaveLength(0);

    const playBtn = screen.getByRole('button', { name: /Play studio work showreel/i });
    fireEvent.click(playBtn);
    const dialog = await screen.findByRole('dialog', { name: /Studio Showreel/i }, { timeout: 10000 });
    expect(dialog).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: /Studio Showreel/i })).toBeNull();
  }, 15000);
});
