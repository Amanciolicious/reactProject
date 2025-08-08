import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Container, Row, Col, Nav } from 'react-bootstrap';

export default function DashboardLayout() {
  return (
    <Container fluid>
      <Row>
        <Col md={2} className="bg-light vh-100 border-end">
          <h5 className="mt-3">Dashboard</h5>
          <Nav defaultActiveKey="stats" className="flex-column mt-4">
            <Nav.Link as={Link} to="stats">Stats</Nav.Link>
            <Nav.Link as={Link} to="settings">Settings</Nav.Link>
          </Nav>
        </Col>
        <Col md={10} className="p-4">
          <Outlet />
        </Col>
      </Row>
    </Container>
  );
}