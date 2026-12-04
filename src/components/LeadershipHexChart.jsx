import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Users } from 'lucide-react';
import testPersonImg from '../../Images/TEST-PERSON.png';

function HexNode({ node, isActive, isConnected, onSelect, onHover }) {
  return (
    <div
      className={`hex-org-node tier-${node.tier}${isActive ? ' is-active' : ''}${
        isConnected ? ' is-connected' : ''
      }`}
    >
      <button
        type="button"
        className="hex-node-trigger"
        onMouseEnter={() => {
          if (window.matchMedia?.('(hover: hover)').matches) onHover(node.id);
        }}
        onClick={() => onSelect(node.id)}
        aria-pressed={isActive}
      >
        <div className="hex-badge-shell">
          {/* Animated Outer Dashed Hexagon Ring */}
          <svg
            className="hex-dashed-svg"
            viewBox="0 0 200 176"
            aria-hidden="true"
          >
            <polygon
              points="52,4 148,4 196,88 148,172 52,172 4,88"
              className="hex-dashed-poly"
            />
          </svg>

          {/* Solid Gradient-Bordered Hexagon + White Interior */}
          <div className="hex-outer-frame">
            <div className="hex-inner-surface">
              {node.isGroup ? (
                <div className="hex-group-emblem">
                  <Users size={30} strokeWidth={1.9} />
                  <span>04 UNITS</span>
                </div>
              ) : (
                <img
                  src={node.photo || testPersonImg}
                  alt={node.name}
                  className={`hex-portrait-img${node.photo ? ' is-real-photo' : ''}`}
                  draggable={false}
                />
              )}
            </div>
          </div>
        </div>

        <div className="hex-node-caption">
          <strong className="hex-node-name">{node.name}</strong>
          <span className="hex-node-role">{node.role}</span>
        </div>
      </button>
    </div>
  );
}

export default function LeadershipHexChart({ users = [] }) {
  const [activeId, setActiveId] = useState('adviser');

  const byId = (id) => users.find((u) => u.id === id);
  const adviser = byId('usr-adv');
  const president = byId('usr-pres');
  const vp = byId('usr-vp');
  const secretary = byId('usr-sec');
  const treasurer = byId('usr-tres');
  const auditor = byId('usr-aud');
  const committeeHeads = users.filter((u) => u.isCommitteeHead && u.status === 'Active');

  const nodes = {
    adviser: {
      id: 'adviser',
      tier: 1,
      branch: 'root',
      name: adviser?.fullName || 'Chen Llanto',
      role: 'Student Ambassador Adviser',
      photo: adviser?.profileImage || null,
      unit: 'Marketing Department — SWU PHINMA',
      quote:
        adviser?.quote ||
        'Overseeing the SWU PHINMA Student Ambassadors under the Marketing Department.',
    },
    president: {
      id: 'president',
      tier: 2,
      branch: 'left',
      name: president?.fullName || 'Rubert Escober',
      role: 'President',
      photo: president?.profileImage || null,
      unit: 'Executive Board • Super Admin',
      quote:
        president?.quote || 'Leading with purpose and upholding the Cobra spirit.',
    },
    vp: {
      id: 'vp',
      tier: 2,
      branch: 'right',
      name: vp?.fullName || 'Noel Condor',
      role: 'Vice-President',
      photo: vp?.profileImage || null,
      unit: 'Executive Board • Events Overseer',
      quote:
        vp?.quote ||
        'Empowering every ambassador to lead with confidence and camaraderie.',
    },
    secretary: {
      id: 'secretary',
      tier: 3,
      branch: 'left-1',
      parent: 'president',
      name: secretary?.fullName || 'Kieth Gilbuena',
      role: 'Secretary',
      photo: secretary?.profileImage || null,
      unit: 'CORE Officer • Documentation Overseer',
      quote:
        secretary?.quote ||
        'Precision, clarity, and coordination behind every campus milestone.',
    },
    treasurer: {
      id: 'treasurer',
      tier: 3,
      branch: 'left-2',
      parent: 'president',
      name: treasurer?.fullName || 'Beatriz So',
      role: 'Treasurer',
      photo: treasurer?.profileImage || null,
      unit: 'CORE Officer • Logistics Overseer',
      quote:
        treasurer?.quote ||
        'Stewardship and transparency supporting every ambassador initiative.',
    },
    auditor: {
      id: 'auditor',
      tier: 3,
      branch: 'right-1',
      parent: 'vp',
      name: auditor?.fullName || 'Joyce Montiman',
      role: 'Auditor',
      photo: auditor?.profileImage || null,
      unit: 'CORE Officer • Branding & Content Overseer',
      quote:
        auditor?.quote ||
        'Accountability, poise, and integrity in every organizational record.',
    },
    heads: {
      id: 'heads',
      tier: 3,
      branch: 'right-2',
      parent: 'vp',
      isGroup: true,
      name: 'Committee Heads',
      role: 'Operational Leads',
      unit:
        committeeHeads.length > 0
          ? committeeHeads.map((h) => h.fullName).join(' • ')
          : 'Logistics • Events • Branding & Content • Documentation',
      quote:
        'Four specialized committee heads leading on-ground ambassador execution across campus.',
    },
  };

  const activeNode = nodes[activeId] || nodes.adviser;

  // Determine which branches & ancestor nodes glow along the command path
  const isLeftTopLit = ['adviser', 'president', 'secretary', 'treasurer'].includes(activeId);
  const isRightTopLit = ['adviser', 'vp', 'auditor', 'heads'].includes(activeId);
  const isLeft1Lit = activeId === 'secretary' || activeId === 'president';
  const isLeft2Lit = activeId === 'treasurer' || activeId === 'president';
  const isRight1Lit = activeId === 'auditor' || activeId === 'vp';
  const isRight2Lit = activeId === 'heads' || activeId === 'vp';

  const isConnected = (id) => {
    if (id === activeId) return true;
    if (id === 'adviser') return true;
    if (id === 'president' && (activeId === 'secretary' || activeId === 'treasurer')) return true;
    if (id === 'vp' && (activeId === 'auditor' || activeId === 'heads')) return true;
    return false;
  };

  return (
    <div className="hex-org-stage">
      {/* Level 1: Apex Adviser */}
      <div className="hex-org-tier hex-tier-1">
        <HexNode
          node={nodes.adviser}
          isActive={activeId === 'adviser'}
          isConnected={isConnected('adviser')}
          onSelect={setActiveId}
          onHover={setActiveId}
        />

        {/* Desktop Orthogonal Dashed Connectors: Tier 1 -> Tier 2 */}
        <div
          className={`hex-branch-elbow elbow-t1-left${isLeftTopLit ? ' is-lit' : ''}`}
          aria-hidden="true"
        >
          <span className="hex-dot hex-dot-start" />
          <span className="hex-dot hex-dot-end" />
        </div>
        <div
          className={`hex-branch-elbow elbow-t1-right${isRightTopLit ? ' is-lit' : ''}`}
          aria-hidden="true"
        >
          <span className="hex-dot hex-dot-start" />
          <span className="hex-dot hex-dot-end" />
        </div>
      </div>

      {/* Mobile vertical dashed stem */}
      <div className="hex-mobile-stem" aria-hidden="true" />

      {/* Level 2: President & Vice-President */}
      <div className="hex-org-tier hex-tier-2">
        <div className="hex-tier-2-slot">
          <HexNode
            node={nodes.president}
            isActive={activeId === 'president'}
            isConnected={isConnected('president')}
            onSelect={setActiveId}
            onHover={setActiveId}
          />
          <div
            className={`hex-branch-elbow elbow-t2-left${isLeft1Lit ? ' is-lit' : ''}`}
            aria-hidden="true"
          >
            <span className="hex-dot hex-dot-start" />
            <span className="hex-dot hex-dot-end" />
          </div>
          <div
            className={`hex-branch-elbow elbow-t2-right${isLeft2Lit ? ' is-lit' : ''}`}
            aria-hidden="true"
          >
            <span className="hex-dot hex-dot-start" />
            <span className="hex-dot hex-dot-end" />
          </div>
        </div>

        <div className="hex-tier-2-slot">
          <HexNode
            node={nodes.vp}
            isActive={activeId === 'vp'}
            isConnected={isConnected('vp')}
            onSelect={setActiveId}
            onHover={setActiveId}
          />
          <div
            className={`hex-branch-elbow elbow-t2-left${isRight1Lit ? ' is-lit' : ''}`}
            aria-hidden="true"
          >
            <span className="hex-dot hex-dot-start" />
            <span className="hex-dot hex-dot-end" />
          </div>
          <div
            className={`hex-branch-elbow elbow-t2-right${isRight2Lit ? ' is-lit' : ''}`}
            aria-hidden="true"
          >
            <span className="hex-dot hex-dot-start" />
            <span className="hex-dot hex-dot-end" />
          </div>
        </div>
      </div>

      {/* Mobile vertical dashed stem */}
      <div className="hex-mobile-stem" aria-hidden="true" />

      {/* Level 3: CORE Officers & Committee Heads */}
      <div className="hex-org-tier hex-tier-3">
        <HexNode
          node={nodes.secretary}
          isActive={activeId === 'secretary'}
          isConnected={isConnected('secretary')}
          onSelect={setActiveId}
          onHover={setActiveId}
        />
        <HexNode
          node={nodes.treasurer}
          isActive={activeId === 'treasurer'}
          isConnected={isConnected('treasurer')}
          onSelect={setActiveId}
          onHover={setActiveId}
        />
        <HexNode
          node={nodes.auditor}
          isActive={activeId === 'auditor'}
          isConnected={isConnected('auditor')}
          onSelect={setActiveId}
          onHover={setActiveId}
        />
        <HexNode
          node={nodes.heads}
          isActive={activeId === 'heads'}
          isConnected={isConnected('heads')}
          onSelect={setActiveId}
          onHover={setActiveId}
        />
      </div>

      {/* Interactive Selected Leader Spotlight Footer */}
      <div key={activeNode.id} className="hex-spotlight-card page-transition">
        <div className="hex-spotlight-copy">
          <span className="hex-spotlight-unit">{activeNode.unit}</span>
          <h4>
            {activeNode.name} <span>&mdash; {activeNode.role}</span>
          </h4>
          <p>&ldquo;{activeNode.quote}&rdquo;</p>
        </div>
        <Link to="/officers" className="btn btn-outline btn-sm">
          <span>All Officers</span>
          <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}
