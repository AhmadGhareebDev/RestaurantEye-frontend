import { useState, useRef } from 'react';
import { ChevronLeft, ChevronRight, LayoutDashboard } from 'lucide-react';
import { Link } from 'react-router-dom';

const cameras = [
  { id: 1,  name: 'Winter Section',  label: 'Winter Section 1' },
  { id: 2,  name: 'Winter Section',  label: 'Winter Section 2' },
  { id: 3,  name: 'Winter Section',  label: 'Winter Section 3' },
  { id: 4,  name: 'The Cashier',     label: 'The Cashier'      },
  { id: 5,  name: 'Hookah Factory',  label: 'Hookah Factory'   },
  { id: 6,  name: 'Bathhouse Ent',   label: 'Bathhouse Ent'    },
  { id: 7,  name: 'Buffet',          label: 'Buffet'           },
  { id: 8,  name: 'The Kitchen',     label: 'The Kitchen 1'    },
  { id: 9,  name: 'The Kitchen',     label: 'The Kitchen 2'    },
  { id: 10, name: 'River Section',   label: 'River Section'    },
  { id: 11, name: 'The Ent',         label: 'The Ent 1'        },
  { id: 12, name: 'The Ent',         label: 'The Ent 2'        },
  { id: 13, name: 'The Ent',         label: 'The Ent 3'        },
  { id: 14, name: 'Summer Section',  label: 'Summer Section 1' },
  { id: 15, name: 'Summer Section',  label: 'Summer Section 2' },
  { id: 16, name: 'The Kitchen',     label: 'The Kitchen 3'    },
];

export default function Live() {
  const [mainIds, setMainIds] = useState([1, 2]);
  const scrollContainerRef = useRef(null);

  const selectMain = (camId) => {
    if (mainIds.includes(camId)) return;
    setMainIds([mainIds[1], camId]);
  };

  const scroll = (direction) => {
    if (scrollContainerRef.current) {
      const scrollAmount = 300;
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="flex flex-col gap-4 h-screen p-4 bg-[#111] box-border justify-between overflow-hidden relative">

      <div className="w-full max-w-8xl mx-auto flex justify-between items-center z-10">
        <Link 
          to="/dashboard" 
          className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#1a1a1a] border border-[#333] text-sm text-[#aaa] hover:text-white hover:bg-[#222] hover:border-[#444] transition-all font-sans font-medium shadow-md"
        >
          <LayoutDashboard size={16} />
          <span>Dashboard</span>
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 w-full max-w-8xl mx-auto items-center my-auto">
        {mainIds.map(id => {
          const cam = cameras.find(c => c.id === id);
          return (
            <div 
              key={id} 
              className="w-full bg-[#1a1a1a] border border-[#333] rounded-lg flex flex-col items-center justify-center aspect-video shadow-lg"
            >
              <span className="text-[#666] text-lg font-sans font-medium">{cam?.label}</span>
            </div>
          );
        })}
      </div>

      <div className="relative flex items-center w-full max-w-7xl mx-auto px-8 group mt-auto">
        
        <button 
          onClick={() => scroll('left')}
          className="absolute left-0 p-1.5 rounded-full bg-[#222] border border-[#333] text-[#aaa] hover:text-white hover:bg-[#333] transition-colors z-10"
          aria-label="Scroll Left"
        >
          <ChevronLeft size={20} />
        </button>

        <div 
          ref={scrollContainerRef}
          className="flex gap-2 overflow-x-hidden pb-1 w-full scroll-smooth"
        >
          {cameras.map(cam => {
            const isMain = mainIds.includes(cam.id);
            return (
              <div
                key={cam.id}
                onClick={() => selectMain(cam.id)}
                className={`cursor-pointer rounded-md overflow-hidden flex flex-col flex-shrink-0 w-[130px] border-2 transition-all ${
                  isMain ? 'border-[#4a90d9] scale-95 opacity-60' : 'border-transparent hover:border-[#555]'
                }`}
              >
                <div className="bg-[#1a1a1a] aspect-video w-full hover:bg-[#252525] transition-colors" />
                <span className="bg-[#222] text-[#888] text-[11px] font-sans px-1.5 py-0.5 text-center truncate">
                  {cam.label}
                </span>
              </div>
            );
          })}
        </div>

        <button 
          onClick={() => scroll('right')}
          className="absolute right-0 p-1.5 rounded-full bg-[#222] border border-[#333] text-[#aaa] hover:text-white hover:bg-[#333] transition-colors z-10"
          aria-label="Scroll Right"
        >
          <ChevronRight size={20} />
        </button>

      </div>

    </div>
  );
}