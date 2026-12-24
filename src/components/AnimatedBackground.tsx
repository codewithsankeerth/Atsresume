import { useState } from 'react';

export function AnimatedBackground() {
  const [particles] = useState(() =>
    Array.from({ length: 50 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 10,
      duration: 5 + Math.random() * 10,
      size: 4 + Math.random() * 8,
    }))
  );

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-gradient-to-br from-sky-100 via-fuchsia-50 to-amber-50">
      {/* Gradient orbs */}
      <div className="absolute top-0 -left-40 w-96 h-96 bg-sky-400/30 rounded-full blur-3xl animate-float" />
      <div className="absolute top-1/4 -right-40 w-80 h-80 bg-fuchsia-300/30 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
      <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-amber-300/30 rounded-full blur-3xl animate-float" style={{ animationDelay: '4s' }} />
      <div className="absolute -bottom-20 right-1/4 w-72 h-72 bg-emerald-300/40 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[30rem] h-[30rem] bg-rose-300/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '3s' }} />

      {/* Floating particles */}
      {particles.map((particle) => (
        <div
          key={particle.id}
          className={`absolute rounded-full animate-float-particle ${
            particle.id % 3 === 0
              ? 'bg-fuchsia-400/30'
              : particle.id % 3 === 1
              ? 'bg-amber-400/30'
              : 'bg-sky-400/30'
          }`}
          style={{
            left: `${particle.left}%`,
            width: particle.size,
            height: particle.size,
            animationDelay: `${particle.delay}s`,
            animationDuration: `${particle.duration}s`,
          }}
        />
      ))}

      {/* Grid pattern overlay */}
      <div
        className="absolute inset-0 opacity-[0.015]"
        style={{
          backgroundImage: `
            linear-gradient(to right, #0ea5e9 1px, transparent 1px),
            linear-gradient(to bottom, #0ea5e9 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      />
    </div>
  );
}
