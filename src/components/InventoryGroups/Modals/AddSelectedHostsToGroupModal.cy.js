import React from 'react';
import {
  groupsInterceptors,
  systemProfileInterceptors,
} from '../../../../cypress/support/interceptors';
import AddSelectedHostsToGroupModal from './AddSelectedHostsToGroupModal';

const ModalWithInventoryRoot = (props) => (
  <div className="inventory">
    <AddSelectedHostsToGroupModal {...props} />
  </div>
);

const mountModal = (
  props = {
    isModalOpen: true,
    setIsModalOpen: () => {},
    modalState: [
      {
        display_name: 'host1',
        id: 'host1-id',
      },
    ],
    reloadData: () => {},
  },
) => {
  cy.mountWithContext(ModalWithInventoryRoot, {}, props);
};

describe('AddSelectedHostsToGroupModal', () => {
  describe('without any permissions', () => {
    before(() => {
      cy.mockWindowInsights({
        userPermissions: [],
      });
    });

    beforeEach(() => {
      groupsInterceptors['successful with some items']();
      systemProfileInterceptors['operating system, successful empty']();
      mountModal();
    });

    it('create workspace button is hidden', () => {
      cy.get('button').contains('Create workspace').should('not.exist');
    });
  });

  describe('with limited groups write permissions', () => {
    it('should still hide the create workspace button', () => {
      cy.mockWindowInsights({
        userPermissions: [
          {
            resourceDefinitions: [
              {
                attributeFilter: {
                  key: 'group.id',
                  value: ['74d41845-9939-428d-933e-1bcffe141219'],
                  operation: 'in',
                },
              },
            ],
            permission: 'inventory:groups:write',
          },
        ],
      });

      mountModal();
      cy.get('button').contains('Create workspace').should('not.exist');
    });
  });

  describe('with groups write permission', () => {
    before(() => {
      cy.mockWindowInsights({
        userPermissions: ['inventory:groups:write'],
      });
    });

    beforeEach(() => {
      groupsInterceptors['successful with some items']();
      mountModal();
    });

    it('makes separate requests when searching groups', () => {
      cy.wait('@getGroups'); // must make initial call
      cy.get('input').type('abc');
      cy.wait('@getGroups').its('request.url').should('contain', '?name=abc');
      cy.get('input').type('d');
      cy.wait('@getGroups').its('request.url').should('contain', '?name=abcd');
    });

    it('create workspace button is visible', () => {
      cy.get('button').contains('Create workspace').should('exist');
      cy.get('button').contains('Create workspace').shouldHaveAriaEnabled();
    });

    it('keeps a long workspace list scrollable without resizing the modal', () => {
      cy.get('.add-selected-to-group-modal').then(($modal) => {
        const modalHeight = $modal[0].getBoundingClientRect().height;

        cy.wait('@getGroups');
        cy.get(
          'input[placeholder="Type or click to select a workspace"]',
        ).click();
        cy.get('.add-selected-to-group-modal .pf-v6-c-menu__list').should(
          ($list) => {
            const listStyle = getComputedStyle($list[0]);
            const { height, width } = $list[0].getBoundingClientRect();

            expect(listStyle.display).not.to.equal('none');
            expect(listStyle.visibility).to.equal('visible');
            expect(height).to.be.greaterThan(0);
            expect(width).to.be.greaterThan(0);
            expect(height).to.be.at.most(
              Math.min(350, window.innerHeight * 0.4) + 1,
            );
            expect($list).to.have.css('overflow-y', 'auto');
            expect($list[0].scrollHeight).to.be.greaterThan(
              $list[0].clientHeight,
            );
          },
        );

        cy.get('.add-selected-to-group-modal').should(($openModal) => {
          expect($openModal[0].getBoundingClientRect().height).to.equal(
            modalHeight,
          );
        });
      });
    });
  });
});
